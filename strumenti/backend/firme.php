<?php
// Solo file PSR-4 del framework. Il tokenizer estrae le dichiarazioni senza caricare plugin opzionali.
$base = realpath($argv[1].'/vendor/laravel/framework/src/Illuminate');
if (!$base) throw new Exception('Manca Laravel');
$risultati = [];
foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($base)) as $file) {
    if ($file->getExtension()!=='php') continue;
    $percorso = substr($file->getPathname(),strlen($base)+1,-4);
    $tipo = 'Illuminate\\'.str_replace('/','\\',$percorso);
    $token = PhpToken::tokenize(file_get_contents($file));
    $dentro = false;
    $livello = 0;
    $pubblico = true;
    $aspetta = false;
    foreach ($token as $i=>$t) {
        if (!$dentro) {
            if ($t->is([T_CLASS,T_INTERFACE,T_TRAIT,T_ENUM]) && ($token[$i+2]->text??'')===$file->getBasename('.php')) {
                $dentro = true;
                $risultati[] = [$tipo,'tipo',''];
            }
            continue;
        }
        if ($t->is(['{',T_CURLY_OPEN,T_DOLLAR_OPEN_CURLY_BRACES])) { $livello++; continue; }
        if ($t->is('}')) {
            if (--$livello===0) break;
            if ($livello===1) $pubblico = true;
            continue;
        }
        if ($livello!==1) continue;
        if ($t->is([T_PRIVATE,T_PROTECTED])) $pubblico=false;
        if ($t->is([';',T_PUBLIC])) $pubblico=true;
        if (!$pubblico || !$t->is(T_FUNCTION)) continue;
        $j=$i+1;
        while (isset($token[$j]) && ($token[$j]->isIgnorable() || $token[$j]->text==='&')) $j++;
        if (!isset($token[$j]) || $token[$j]->text==='(') continue;
        $nome = $token[$j]->text;
        $firma = '';
        while (isset($token[$j]) && !$token[$j]->is(['{',';'])) {
            $p = $token[$j++];
            if (!$p->is([T_COMMENT,T_DOC_COMMENT])) $firma.=$p->text;
        }
        $risultati[] = [$tipo.'::'.$nome,'metodo',trim(preg_replace('/\s+/',' ',$firma))];
    }
}
echo json_encode($risultati,JSON_THROW_ON_ERROR);
