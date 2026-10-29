//! Generates the Tauri context.

use std::path::Path;

fn main() {
    // Tauri bundles the QuickJS program listed in `externalBin`, and wants it before it builds.
    let target = std::env::var("TARGET").expect("cargo sets TARGET");
    let exe = if target.contains("windows") {
        ".exe"
    } else {
        ""
    };
    let qjs = Path::new("binaries").join(format!("tafrigh-qjs-{target}{exe}"));
    println!("cargo:rerun-if-changed={}", qjs.display());
    assert!(
        qjs.is_file(),
        "{} is missing: run `pnpm fetch-quickjs` in apps/desktop first",
        qjs.display()
    );
    tauri_build::build();
}
