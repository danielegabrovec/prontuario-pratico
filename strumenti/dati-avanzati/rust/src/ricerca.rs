use crate::Articolo;
use serde::Deserialize;
use unicode_normalization::{UnicodeNormalization,char::is_combining_mark};

#[derive(Deserialize,Default)]
pub struct Filtro {
    q:Option<String>,modo:Option<String>,minimo:Option<i32>,massimo:Option<i32>,
    dopo:Option<i32>,limite:Option<usize>
}

fn pulisci(s:&str)->String{
    s.trim().to_lowercase().nfd().filter(|c|!is_combining_mark(*c)).collect()
}

fn distanza(a:&str,b:&str)->usize{
    let y:Vec<char>=b.chars().collect();
    let mut riga:Vec<usize>=(0..=y.len()).collect();
    for (i,c) in a.chars().enumerate(){
        let mut nuova=vec![i+1];
        for (j,d) in y.iter().enumerate(){
            nuova.push((nuova[j]+1).min(riga[j+1]+1).min(riga[j]+usize::from(c!=*d)));
        }
        riga=nuova;
    }
    riga[y.len()]
}

pub fn filtra(mut righe:Vec<Articolo>,f:Filtro)->Option<Vec<Articolo>>{
    let q=pulisci(&f.q.unwrap_or_default());
    let modo=f.modo.as_deref().unwrap_or("prefisso");
    let (min,max)=(f.minimo.unwrap_or(0),f.massimo.unwrap_or(1000000));
    let dopo=f.dopo.unwrap_or(0);
    let limite=f.limite.unwrap_or(20);
    if min<0 || max<min || max>1000000 || dopo<0 || q.chars().count()>80 || !(1..=100).contains(&limite)
        || !matches!(modo,"prefisso"|"contiene"|"simile"|"parole"){return None;}
    righe.retain(|p|{
        if p.id<=dopo || !(min..=max).contains(&p.pezzi){return false;}
        let nome=pulisci(&p.nome);
        match modo{
            "simile"=>distanza(&nome,&q)<=1,
            "contiene"=>nome.contains(&q),
            "parole"=>q.split_whitespace().all(|t|nome.split_whitespace().any(|w|w==t)),
            _=>nome.starts_with(&q)
        }
    });
    righe.sort_by_key(|p|p.id);
    righe.truncate(limite);
    Some(righe)
}
