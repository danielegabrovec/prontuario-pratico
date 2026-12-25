#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use ponte::{Stato,Comando};
use std::env;
use tauri::{WebviewUrl,WebviewWindowBuilder};

#[tauri::command]
async fn esegui(comando:Comando)->Result<Stato,String>{
    tauri::async_runtime::spawn_blocking(move||comando.richiesta()).await
        .map_err(|_|"Operazione interrotta".to_string())?
}

#[tauri::command]
fn fine(app:tauri::AppHandle,n:i32){
    if env::var("SCORTE_PROVA").as_deref()==Ok("1"){
        println!("{n} gesti OK");
        app.exit(if n==24 {0}else{1});
    }
}

fn main(){
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![esegui,fine])
        .setup(|app|{
            let prova=env::var("SCORTE_PROVA").as_deref()==Ok("1");
            let mut vista=WebviewWindowBuilder::new(app,"main",WebviewUrl::App("index.html".into()))
                .title("Scorte · Tauri").inner_size(1060.,800.).min_inner_size(380.,510.).visible(!prova);
            if prova {
                let casi:serde_json::Value=serde_json::from_str(include_str!("../../../prove/casi.json"))?;
                vista=vista.initialization_script(format!("window.__SCORTE_PROVA__={};",casi));
            }
            vista.build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("Avvio di Tauri non riuscito");
}
