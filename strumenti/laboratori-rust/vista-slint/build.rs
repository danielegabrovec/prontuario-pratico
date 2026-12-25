fn main() {
    // Il test individua i pulsanti per etichetta, senza coordinate fisse.
    let config = slint_build::CompilerConfiguration::new().with_debug_info(cfg!(debug_assertions));
    slint_build::compile_with_config("ui/magazzino.slint", config).expect("Controlla la vista Slint");
}
