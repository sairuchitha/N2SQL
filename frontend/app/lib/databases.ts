export interface RegisteredDatabase {
  id: string
  name: string
  connection_string: string
}

const KEY = "n2sql_databases"

export function loadDatabases(): RegisteredDatabase[] {
  if (typeof window === "undefined") return []
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]")
  } catch {
    return []
  }
}

export function saveDatabases(dbs: RegisteredDatabase[]) {
  localStorage.setItem(KEY, JSON.stringify(dbs))
}

export function addDatabase(name: string, connection_string: string): RegisteredDatabase {
  const db: RegisteredDatabase = { id: crypto.randomUUID(), name, connection_string }
  saveDatabases([...loadDatabases(), db])
  return db
}

export function removeDatabase(id: string) {
  saveDatabases(loadDatabases().filter(d => d.id !== id))
}
