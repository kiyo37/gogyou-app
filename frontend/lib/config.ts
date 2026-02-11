export async function loadConfig() {
  const res = await fetch("/config.json");
  if (!res.ok) throw new Error("config_load_failed");
  return res.json();
}