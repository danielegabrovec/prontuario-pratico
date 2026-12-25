//! Modello condiviso. Il caricamento HTTP iniziale è un adattatore facoltativo.
mod modello;
pub use modello::*;

#[cfg(feature = "client")]
pub mod client;

pub mod banco;
pub mod esercizi;
