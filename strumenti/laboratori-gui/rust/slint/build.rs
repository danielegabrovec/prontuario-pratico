fn main(){
    let config=slint_build::CompilerConfiguration::new().with_debug_info(cfg!(debug_assertions));
    slint_build::compile_with_config("scorte.slint",config).expect("Errore nella vista");
}
