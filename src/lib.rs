use rusqlite::Connection;
use serde_json::{json, Value};
use std::path::Path;

const GENERATIONS: [(&str, i64, &str); 7] = [
    ("olorocos-2002", 2002, "Olorocos"),
    ("o2-2004", 2004, "Olocoons O2"),
    ("h2o-2005", 2005, "Olocoons H2O"),
    ("o3-2006", 2006, "Olocoons O3"),
    ("tierra-2007", 2007, "Misión Tierra 07"),
    ("trilogia-2008", 2008, "Trilogía Olocoons"),
    ("bosque-2010", 2010, "Secretos del Bosque"),
 ];

// Retained solely for backward-compatible SAV and SQLite IDs.
const ARCHIVED_GENERATIONS: [(&str, i64, &str); 2] = [
    ("o2-2023", 2023, "Olocoons O2 — Relanzamiento"),
    ("nito-2025", 2025, "Olocoons O2 — Nito Sorpresa"),
];

fn catalog(conn: &mut Connection) -> rusqlite::Result<Value> {
    conn.execute_batch("CREATE TABLE IF NOT EXISTS generations (
        id TEXT PRIMARY KEY, year INTEGER NOT NULL, name TEXT NOT NULL
    );")?;
    let tx = conn.transaction()?;
    for (id, year, name) in GENERATIONS.into_iter().chain(ARCHIVED_GENERATIONS) {
        tx.execute("INSERT INTO generations (id, year, name) VALUES (?1, ?2, ?3)
            ON CONFLICT(id) DO UPDATE SET year=excluded.year, name=excluded.name",
            rusqlite::params![id, year, name])?;
    }
    tx.execute_batch("CREATE TABLE IF NOT EXISTS catalog_records (
        id TEXT PRIMARY KEY, generation TEXT NOT NULL REFERENCES generations(id),
        name TEXT NOT NULL, kind TEXT NOT NULL, source TEXT NOT NULL,
        status TEXT NOT NULL, note TEXT NOT NULL
    );")?;
    let seed: Value = serde_json::from_str(include_str!("../data/catalog.json"))
        .expect("catalog.json must be valid");
    for item in seed["records"].as_array().expect("records must be an array").iter()
        .chain(seed["archived_records"].as_array().expect("archived_records must be an array").iter()) {
        let field = |key: &str| item[key].as_str().expect("catalog field must be text");
        tx.execute("INSERT INTO catalog_records (id,generation,name,kind,source,status,note)
            VALUES (?1,?2,?3,?4,?5,?6,?7)
            ON CONFLICT(id) DO UPDATE SET generation=excluded.generation,name=excluded.name,
            kind=excluded.kind,source=excluded.source,status=excluded.status,note=excluded.note",
            rusqlite::params![field("id"),field("generation"),field("name"),field("kind"),
                field("source"),field("status"),field("note")])?;
    }
    tx.commit()?;
    let mut stmt = conn.prepare("SELECT id,year,name FROM generations WHERE year<=2010 ORDER BY year,id")?;
    let mut rows = stmt.query_map([], |row| {
        Ok(json!({"id":row.get::<_,String>(0)?,"year":row.get::<_,i64>(1)?,
            "name":row.get::<_,String>(2)?,"cover":null,"catalog_status":"partial"}))
    })?.collect::<rusqlite::Result<Vec<_>>>()?;
    drop(stmt);
    for g in &mut rows {
        let id = g["id"].as_str().expect("generation id").to_owned();
        let mut items = conn.prepare("SELECT id,name,kind,source,status,note FROM catalog_records
            WHERE generation=?1 AND status<>\'archivada\' ORDER BY kind,name,id")?;
        let entries = items.query_map([&id], |row| Ok(json!({
            "id":row.get::<_,String>(0)?,"name":row.get::<_,String>(1)?,
            "kind":row.get::<_,String>(2)?,"source":row.get::<_,String>(3)?,
            "status":row.get::<_,String>(4)?,"note":row.get::<_,String>(5)?,
            "image":null,"aroma":null
        })))?.collect::<rusqlite::Result<Vec<_>>>()?;
        g["piece_count"] = json!(entries.iter().filter(|e| e["status"]=="documentada").count());
        g["reference_count"] = json!(entries.iter().filter(|e| e["status"]=="referencia").count());
        g["research"] = seed["generations"][&id].clone();
        g["entries"] = json!(entries);
    }
    conn.execute_batch("CREATE TABLE IF NOT EXISTS aroma_state (singleton INTEGER PRIMARY KEY CHECK(singleton=1), payload TEXT NOT NULL)")?;
    let raw:String = conn.query_row("SELECT COALESCE((SELECT payload FROM aroma_state WHERE singleton=1),'{}')", [], |r|r.get(0))?;
    let state:Value=serde_json::from_str(&raw).map_err(|_|rusqlite::Error::InvalidQuery)?;
    let mut archived = conn.prepare("SELECT id FROM catalog_records WHERE generation IN (\'o2-2023\',\'nito-2025\') OR status=\'archivada\' ORDER BY id")?;
    let archived_ids = archived.query_map([], |row| row.get::<_,String>(0))?.collect::<rusqlite::Result<Vec<_>>>()?;
    Ok(json!({"generations":rows,"state":state,"archived_ids":archived_ids}))
}

pub fn catalog_json(path: &Path) -> rusqlite::Result<Value> {
    let mut conn = Connection::open(path)?;
    catalog(&mut conn)
}

#[cfg(target_os = "android")]
#[no_mangle]
pub extern "system" fn Java_mx_adolfogu_olocoons_MainActivity_nativeCatalog(
    mut env: jni::JNIEnv, _class: jni::objects::JClass, path: jni::objects::JString,
) -> jni::sys::jstring {
    let result = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
        let path: String = match env.get_string(&path) {
            Ok(s) => s.into(),
            Err(_) => return json!({"error":"No se pudo abrir la ruta privada."}),
        };
        catalog_json(Path::new(&path)).unwrap_or_else(|_| json!({"error":"No se pudo abrir el catálogo local."}))
    })).unwrap_or_else(|_| json!({"error":"Error interno del núcleo Rust."}));
    env.new_string(result.to_string()).map(|s| s.into_raw()).unwrap_or(std::ptr::null_mut())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn seven_distinct_generations_idempotent() {
        let mut db = Connection::open_in_memory().unwrap();
        let first = catalog(&mut db).unwrap();
        let second = catalog(&mut db).unwrap();
        assert_eq!(first, second);
        let rows = first["generations"].as_array().unwrap();
        assert_eq!(rows.len(), 7);
        let ids: std::collections::HashSet<_> = rows.iter().map(|r| r["id"].as_str().unwrap()).collect();
        assert_eq!(ids.len(), 7);
        assert!(rows.iter().all(|r| r["catalog_status"] == "partial"));
        assert_eq!(rows.iter().map(|r|r["piece_count"].as_u64().unwrap()).sum::<u64>(),4);
        assert_eq!(rows.iter().map(|r|r["reference_count"].as_u64().unwrap()).sum::<u64>(),148);
        let ids: Vec<_> = rows.iter().flat_map(|r|r["entries"].as_array().unwrap())
            .map(|r|r["id"].as_str().unwrap()).collect();
        assert_eq!(ids.len(), ids.iter().collect::<std::collections::HashSet<_>>().len());
    }
    #[test]
    fn olorroca_is_collectible_and_preserves_existing_marks() {
        let mut db = Connection::open_in_memory().unwrap();
        catalog(&mut db).unwrap();
        let old = "o2-2004/personaje/gruba";
        let new = "o2-2004/accesorio/olorroca";
        save_state(&mut db, &json!({"ids":[old]}).to_string()).unwrap();
        let data = catalog(&mut db).unwrap();
        let g = data["generations"].as_array().unwrap().iter().find(|r|r["id"]=="o2-2004").unwrap();
        assert_eq!(g["entries"].as_array().unwrap().iter().filter(|r|r["kind"]!="figura").count(),21);
        assert!(g["entries"].as_array().unwrap().iter().any(|r|r["id"]==new && r["kind"]=="accesorio"));
        assert_eq!(data["state"]["ids"],json!([old]));
        save_state(&mut db,&json!({"ids":[old,new]}).to_string()).unwrap();
        assert_eq!(catalog(&mut db).unwrap()["state"]["ids"],json!([old,new]));
    }
    #[test]
    fn o3_individual_figures_preserve_legacy_marks() {
        let mut db = Connection::open_in_memory().unwrap();
        catalog(&mut db).unwrap();
        let legacy = "o3-2006/personaje/sipi-y-nopo";
        let other = "h2o-2005/personaje/rabak";
        let ids = json!({"ids":[legacy,other],"theme":2});
        save_state(&mut db,&ids.to_string()).unwrap();
        let data = catalog(&mut db).unwrap();
        let g = data["generations"].as_array().unwrap().iter().find(|r|r["id"]=="o3-2006").unwrap();
        let entries = g["entries"].as_array().unwrap();
        assert_eq!(entries.iter().filter(|r|r["id"]!=legacy).count(),23);
        for id in ["o3-2006/personaje/rabak","o3-2006/personaje/gruba","o3-2006/personaje/sipi","o3-2006/personaje/nopo"] {
            assert!(entries.iter().any(|r|r["id"]==id));
        }
        assert_eq!(data["state"],ids);
        let updated = json!({"ids":[legacy,other,"o3-2006/personaje/sipi"]});
        save_state(&mut db,&updated.to_string()).unwrap();
        assert_eq!(catalog(&mut db).unwrap()["state"],updated);
    }
    #[test]
    fn tierra_has_23_independent_figures_and_preserves_marks() {
        let mut db = Connection::open_in_memory().unwrap();
        catalog(&mut db).unwrap();
        let previous = json!({"ids":["tierra-2007/personaje/electron","o3-2006/personaje/rabak"],"theme":2});
        save_state(&mut db,&previous.to_string()).unwrap();
        let data = catalog(&mut db).unwrap();
        let generation = data["generations"].as_array().unwrap().iter().find(|r|r["id"]=="tierra-2007").unwrap();
        assert_eq!(generation["entries"].as_array().unwrap().len(),23);
        assert_eq!(data["state"],previous);
        let selected = json!({"ids":["tierra-2007/personaje/electron","o3-2006/personaje/rabak","tierra-2007/personaje/rabak","tierra-2007/personaje/sipi","tierra-2007/personaje/nopo"]});
        save_state(&mut db,&selected.to_string()).unwrap();
        assert_eq!(catalog(&mut db).unwrap()["state"],selected);
    }
    #[test]
    fn trilogia_megacocos_preserve_old_ids_and_marks() {
        let mut db = Connection::open_in_memory().unwrap();
        catalog(&mut db).unwrap();
        let prior = json!({"ids":["trilogia-2008/megacoco/gruba","o2-2004/personaje/gruba"],"theme":2});
        save_state(&mut db,&prior.to_string()).unwrap();
        let data = catalog(&mut db).unwrap();
        let g = data["generations"].as_array().unwrap().iter().find(|r|r["id"]=="trilogia-2008").unwrap();
        let entries = g["entries"].as_array().unwrap();
        assert_eq!(entries.len(),21);
        assert!(entries.iter().all(|r|r["kind"]=="megacoco"));
        assert_eq!(data["state"],prior);
        let updated = json!({"ids":["trilogia-2008/megacoco/gruba","trilogia-2008/megacoco/begonia","o2-2004/personaje/gruba"]});
        save_state(&mut db,&updated.to_string()).unwrap();
        assert_eq!(catalog(&mut db).unwrap()["state"],updated);
    }
    #[test]
    fn bosque_sizes_are_independent_and_old_marks_remain() {
        let mut db=Connection::open_in_memory().unwrap();
        catalog(&mut db).unwrap();
        let old=json!({"ids":["bosque-2010/figura/azalea","bosque-2010/personaje/morfea","bosque-2010/personaje/ciado"],"theme":2});
        save_state(&mut db,&old.to_string()).unwrap();
        let data=catalog(&mut db).unwrap();
        let g=data["generations"].as_array().unwrap().iter().find(|r|r["id"]=="bosque-2010").unwrap();
        let entries=g["entries"].as_array().unwrap();
        assert_eq!(entries.len(),21);
        assert_eq!(entries.iter().filter(|r|r["kind"]=="pequena").count(),12);
        assert_eq!(entries.iter().filter(|r|r["kind"]=="grande").count(),9);
        assert_eq!(data["state"],old);
        assert!(data["archived_ids"].as_array().unwrap().iter().any(|x|x=="bosque-2010/figura/azalea"));
        let updated=json!({"ids":["bosque-2010/figura/azalea","bosque-2010/personaje/morfea","bosque-2010/pequena/ciado","bosque-2010/grande/ciado"]});
        save_state(&mut db,&updated.to_string()).unwrap();
        assert_eq!(catalog(&mut db).unwrap()["state"],updated);
    }
    #[test]
    fn upgrades_existing_generation_database() {
        let mut db = Connection::open_in_memory().unwrap();
        db.execute_batch("CREATE TABLE generations (id TEXT PRIMARY KEY, year INTEGER NOT NULL, name TEXT NOT NULL);
            INSERT INTO generations VALUES ('o2-2023',2023,'Old name');").unwrap();
        let data = catalog(&mut db).unwrap();
        assert_eq!(data["generations"].as_array().unwrap().len(),7);
        assert!(data["generations"].as_array().unwrap().iter().all(|r| r["year"].as_i64().unwrap()<=2010));
        assert_eq!(data["archived_ids"].as_array().unwrap().len(),42);
        let old=json!({"ids":["o2-2023/llavero/gruba","nito-2025/candidato/batski","trilogia-2008/megacoco/gruba"],"theme":2});
        save_state(&mut db,&old.to_string()).unwrap();
        assert_eq!(catalog(&mut db).unwrap()["state"],old);
        let updated=json!({"ids":["o2-2023/llavero/gruba","nito-2025/candidato/batski","trilogia-2008/megacoco/gruba","tierra-2007/personaje/rabak"],"theme":2});
        save_state(&mut db,&updated.to_string()).unwrap();
        assert_eq!(catalog(&mut db).unwrap()["state"],updated);
    }
}

fn avatar_table(db:&Connection)->rusqlite::Result<()> {
    db.execute_batch("CREATE TABLE IF NOT EXISTS profile_avatar (singleton INTEGER PRIMARY KEY CHECK(singleton=1), photo TEXT NOT NULL)")
}
fn avatar_read(db:&Connection)->rusqlite::Result<Option<String>> {
    use rusqlite::OptionalExtension;
    avatar_table(db)?;
    db.query_row("SELECT photo FROM profile_avatar WHERE singleton=1",[],|r|r.get(0)).optional()
}
fn avatar_write(db:&Connection, photo:&str)->rusqlite::Result<()> {
    if photo.len()>1333336 || !photo.bytes().all(|b|b.is_ascii_alphanumeric()||b==b'+'||b==b'/'||b==b'=') {
        return Err(rusqlite::Error::InvalidQuery);
    }
    avatar_table(db)?;
    db.execute("INSERT INTO profile_avatar VALUES(1,?1) ON CONFLICT(singleton) DO UPDATE SET photo=excluded.photo",[photo])?;
    Ok(())
}
fn save_state(db: &mut Connection, raw: &str) -> rusqlite::Result<()> {
    save_state_with_avatar(db,raw,None)
}
fn save_state_with_avatar(db: &mut Connection, raw: &str, avatar:Option<&str>) -> rusqlite::Result<()> {
    use rusqlite::Error::InvalidQuery;
    if raw.len()>262144 {return Err(InvalidQuery);}
    let value:Value=serde_json::from_str(raw).map_err(|_|InvalidQuery)?;
    if let Some(name)=value.get("profileName") {
        let name=name.as_str().ok_or(InvalidQuery)?;
        if name.encode_utf16().count()>60 || name.chars().any(char::is_control) {
            return Err(InvalidQuery);
        }
    }
    let ids=value["ids"].as_array().ok_or(InvalidQuery)?;
    let tx=db.transaction()?;
    {
        let mut check=tx.prepare("SELECT 1 FROM catalog_records WHERE id=?1")?;
        let mut seen=std::collections::HashSet::new();
        for id in ids {
            let id=id.as_str().ok_or(InvalidQuery)?;
            if !seen.insert(id)||!check.exists([id])? { return Err(InvalidQuery); }
        }
    }
    tx.execute("INSERT INTO aroma_state(singleton,payload) VALUES(1,?1) ON CONFLICT(singleton) DO UPDATE SET payload=excluded.payload",[raw])?;
    if let Some(photo)=avatar { avatar_write(&tx,photo)?; }
    tx.commit()
}

#[cfg(target_os="android")]
#[no_mangle]
pub extern "system" fn Java_mx_adolfogu_olocoons_MainActivity_nativeReadAvatar(
    mut env:jni::JNIEnv, _class:jni::objects::JClass, path:jni::objects::JString
) -> jni::sys::jstring {
    let result=std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| -> Option<String> {
        let file:String=env.get_string(&path).ok()?.into();
        avatar_read(&Connection::open(file).ok()?).ok().flatten()
    })).ok().flatten();
    match result {
        Some(photo)=>env.new_string(photo).map(|s|s.into_raw()).unwrap_or(std::ptr::null_mut()),
        None=>std::ptr::null_mut(),
    }
}
#[cfg(target_os="android")]
#[no_mangle]
pub extern "system" fn Java_mx_adolfogu_olocoons_MainActivity_nativeWriteAvatar(
    mut env:jni::JNIEnv, _class:jni::objects::JClass, path:jni::objects::JString, photo:jni::objects::JString
) -> jni::sys::jboolean {
    std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| -> Option<()> {
        let file:String=env.get_string(&path).ok()?.into();
        let image:String=env.get_string(&photo).ok()?.into();
        avatar_write(&Connection::open(file).ok()?,&image).ok()
    })).ok().flatten().is_some() as jni::sys::jboolean
}
#[cfg(target_os="android")]
#[no_mangle]
pub extern "system" fn Java_mx_adolfogu_olocoons_MainActivity_nativeRestoreProfile(
    mut env:jni::JNIEnv, _class:jni::objects::JClass, path:jni::objects::JString, data:jni::objects::JString, photo:jni::objects::JString
) -> jni::sys::jboolean {
    std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| -> Option<()> {
        let file:String=env.get_string(&path).ok()?.into();
        let raw:String=env.get_string(&data).ok()?.into();
        let image:String=env.get_string(&photo).ok()?.into();
        save_state_with_avatar(&mut Connection::open(file).ok()?,&raw,Some(&image)).ok()
    })).ok().flatten().is_some() as jni::sys::jboolean
}

#[cfg(target_os="android")]
#[no_mangle]
pub extern "system" fn Java_mx_adolfogu_olocoons_MainActivity_nativeSave(
    mut env:jni::JNIEnv, _class:jni::objects::JClass, path:jni::objects::JString, data:jni::objects::JString
) -> jni::sys::jboolean {
    std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| -> Option<()> {
        let file:String=env.get_string(&path).ok()?.into();
        let raw:String=env.get_string(&data).ok()?.into();
        save_state(&mut Connection::open(file).ok()?,&raw).ok()
    })).ok().flatten().is_some() as jni::sys::jboolean
}

#[test]
fn collection_persists_and_rejects_bad_ids(){
    let mut db=Connection::open_in_memory().unwrap();
    catalog(&mut db).unwrap();
    let data=json!({"ids":["olorocos-2002/personaje/acibio"],"theme":2});
    save_state(&mut db,&data.to_string()).unwrap();
    assert!(save_state(&mut db,r#"{"ids":["inexistente"]}"#).is_err());
    assert_eq!(catalog(&mut db).unwrap()["state"],data);
    save_state(&mut db,r#"{"ids":[]}"#).unwrap();
    assert_eq!(catalog(&mut db).unwrap()["state"]["ids"],json!([]));
}


#[test]
fn local_profile_name_is_optional_and_preserves_collection() {
    let mut db=Connection::open_in_memory().unwrap();
    catalog(&mut db).unwrap();
    let old=json!({"ids":["olorocos-2002/personaje/acibio"],"theme":2});
    save_state(&mut db,&old.to_string()).unwrap();
    let mut updated=old.clone();
    updated["profileName"]=json!("Adolfo 🌿");
    save_state(&mut db,&updated.to_string()).unwrap();
    assert_eq!(catalog(&mut db).unwrap()["state"],updated);
    let mut bad=updated.clone();
    for name in [json!("a".repeat(61)),json!("bad\nname"),json!(123)] {
        bad["profileName"]=name;
        assert!(save_state(&mut db,&bad.to_string()).is_err());
        assert_eq!(catalog(&mut db).unwrap()["state"],updated);
    }
    updated["profileName"]=json!("");
    save_state(&mut db,&updated.to_string()).unwrap();
    assert_eq!(catalog(&mut db).unwrap()["state"],updated);
}

#[test]
fn restore_profile_and_collection_are_atomic() {
    let mut db=Connection::open_in_memory().unwrap();
    catalog(&mut db).unwrap();
    assert_eq!(avatar_read(&db).unwrap(),None);
    avatar_write(&db,"YWJj").unwrap();
    let old=json!({"ids":["olorocos-2002/personaje/acibio"],"profileName":"Anterior"});
    save_state(&mut db,&old.to_string()).unwrap();
    let updated=json!({"ids":[],"profileName":"Nuevo"});
    assert!(save_state_with_avatar(&mut db,&updated.to_string(),Some("!")).is_err());
    assert_eq!(catalog(&mut db).unwrap()["state"],old);
    assert_eq!(avatar_read(&db).unwrap().as_deref(),Some("YWJj"));
    assert!(save_state_with_avatar(&mut db,r#"{"ids":["inexistente"]}"#,Some("")).is_err());
    assert_eq!(avatar_read(&db).unwrap().as_deref(),Some("YWJj"));
    save_state_with_avatar(&mut db,&updated.to_string(),Some("")).unwrap();
    assert_eq!(catalog(&mut db).unwrap()["state"],updated);
    assert_eq!(avatar_read(&db).unwrap().as_deref(),Some(""));
    save_state(&mut db,&old.to_string()).unwrap();
    assert_eq!(avatar_read(&db).unwrap().as_deref(),Some(""));
}
