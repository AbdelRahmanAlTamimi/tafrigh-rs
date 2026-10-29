//! Wit tokens in the system keychain: macOS Keychain, Windows Credential Manager or the Secret
//! Service on Linux. There is no other place they are kept, and no fallback when the keychain
//! can't be reached.

use std::sync::LazyLock;

use keyring_core::{Entry, Error};

const SERVICE: &str = "tools.arabi.tafrigh";
const WIT_TOKENS: &str = "wit-tokens";

/// Opens the system's credential store, once.
static STORE: LazyLock<Result<(), String>> = LazyLock::new(|| {
    #[cfg(target_os = "macos")]
    let store = apple_native_keyring_store::keychain::Store::new();
    #[cfg(target_os = "windows")]
    let store = windows_native_keyring_store::Store::new();
    #[cfg(all(unix, not(target_os = "macos")))]
    let store = zbus_secret_service_keyring_store::Store::new();
    store.map_err(|error| describe(&error)).map(|store| {
        keyring_core::set_default_store(store);
    })
});

fn describe(error: &Error) -> String {
    format!("the system keychain could not be used: {error}")
}

fn entry() -> Result<Entry, String> {
    STORE.clone()?;
    Entry::new(SERVICE, WIT_TOKENS).map_err(|error| describe(&error))
}

/// The saved Wit tokens, comma-separated, or `None` when none are saved.
pub fn wit_tokens() -> Result<Option<String>, String> {
    read(&entry()?)
}

/// Saves Wit tokens, replacing the ones saved before.
pub fn save_wit_tokens(tokens: &str) -> Result<(), String> {
    write(&entry()?, tokens)
}

/// Deletes the saved Wit tokens. Nothing saved is fine.
pub fn forget_wit_tokens() -> Result<(), String> {
    forget(&entry()?)
}

fn read(entry: &Entry) -> Result<Option<String>, String> {
    match entry.get_password() {
        Ok(tokens) => Ok(Some(tokens)),
        Err(Error::NoEntry) => Ok(None),
        Err(error) => Err(describe(&error)),
    }
}

fn write(entry: &Entry, tokens: &str) -> Result<(), String> {
    entry.set_password(tokens).map_err(|error| describe(&error))
}

fn forget(entry: &Entry) -> Result<(), String> {
    match entry.delete_credential() {
        Ok(()) | Err(Error::NoEntry) => Ok(()),
        Err(error) => Err(describe(&error)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn saves_replaces_and_forgets_tokens() {
        use keyring_core::api::CredentialStoreApi;
        let store = keyring_core::mock::Store::new().unwrap();
        let entry = store.build(SERVICE, WIT_TOKENS, None).unwrap();
        assert_eq!(read(&entry).unwrap(), None);
        write(&entry, "a,b").unwrap();
        assert_eq!(read(&entry).unwrap().as_deref(), Some("a,b"));
        write(&entry, "c").unwrap();
        assert_eq!(read(&entry).unwrap().as_deref(), Some("c"));
        forget(&entry).unwrap();
        assert_eq!(read(&entry).unwrap(), None);
        // Forgetting what isn't there is fine.
        forget(&entry).unwrap();
    }

    /// Needs a running keychain, so it only runs on request: `cargo test -- --ignored`. It saves
    /// and deletes the app's real entry.
    #[test]
    #[ignore = "uses the system keychain"]
    fn round_trips_through_the_system_keychain() {
        let before = wit_tokens().unwrap();
        save_wit_tokens("test-token-a,test-token-b").unwrap();
        assert_eq!(
            wit_tokens().unwrap().as_deref(),
            Some("test-token-a,test-token-b")
        );
        forget_wit_tokens().unwrap();
        assert_eq!(wit_tokens().unwrap(), None);
        if let Some(before) = before {
            save_wit_tokens(&before).unwrap();
        }
    }
}
