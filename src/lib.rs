use rusqlite::Connection;
use serde_json::{json, Value};
use std::path::Path;

const GENERATIONS: [(&str, i64, &str); 9] = [
    ("olorocos-2002", 2002, "Olorocos"),
    ("o2-2004", 2004, "Olocoons O2"),
    ("h2o-2005", 2005, "Olocoons H2O"),
    ("o3-2006", 2006, "Olocoons O3"),
    ("tierra-2007", 2007, "Misión Tierra 07"),
    ("trilogia-2008", 2008, "Trilogía Olocoons"),
    ("bosque-2010", 2010, "Secretos del Bosque"),
    ("o2-2023", 2023, "Olocoons O2 — Relanzamiento"),
    ("nito-2025", 2025, "Olocoons O2 — Nito Sorpresa"),
];

fn catalog(conn: &mut Connection) -> rusqlite::Result<Value> {
    conn.execute_batch("CREATE TABLE IF NOT EXISTS generations (
        id TEXT PRIMARY KEY, year INTEGER NOT NULL, name TEXT NOT NULL
    );")?;
    let tx = conn.transaction()?;
    for (id, year, name) in GENERATIONS {
        tx.execute("INSERT INTO generations (id, year, name) VALUES (?1, ?2, ?3)
            ON CONFLICT(id) DO UPDATE SET year=excluded.year, name=excluded.name",
            rusqlite::params![id, year, name])?;
    }
    tx.commit()?;
    let mut stmt = conn.prepare("SELECT id,year,name FROM generations ORDER BY year,id")?;
    let rows = stmt.query_map([], |row| {
        Ok(json!({"id":row.get::<_,String>(0)?,"year":row.get::<_,i64>(1)?,
            "name":row.get::<_,String>(2)?,"cover":null,"catalog_status":"pending"}))
    })?.collect::<rusqlite::Result<Vec<_>>>()?;
    Ok(json!({"generations":rows}))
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
    fn nine_distinct_generations_idempotent() {
        let mut db = Connection::open_in_memory().unwrap();
        let first = catalog(&mut db).unwrap();
        let second = catalog(&mut db).unwrap();
        assert_eq!(first, second);
        let rows = first["generations"].as_array().unwrap();
        assert_eq!(rows.len(), 9);
        let ids: std::collections::HashSet<_> = rows.iter().map(|r| r["id"].as_str().unwrap()).collect();
        assert_eq!(ids.len(), 9);
        assert!(rows.iter().all(|r| r["catalog_status"] == "pending"));
    }
}
