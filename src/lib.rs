//! The `tafrigh` command's argument model and run setup.
//!
//! The binary and the desktop app both turn the same arguments into a [`setup::Run`] and build
//! the pipeline with [`prepare::prepare`], so options, defaults and validation stay identical.

pub mod cli;
pub mod prepare;
pub mod setup;
