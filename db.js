const PlayerDB = (() => {
  // 🔹 Replace with your actual Supabase project details
  const SUPABASE_URL = "YOUR_PROJECT_URL";
  const SUPABASE_KEY = "YOUR_ANON_KEY";

  const supabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  // 🔹 Get all players (same as before, but from Supabase)
  async function getPlayers() {
    const { data, error } = await supabase
      .from("players")
      .select("*");

    if (error) {
      console.error("Failed to fetch players:", error);
      return null;
    }

    return data;
  }

  // 🔹 Replace full player list (used in your current system)
  async function setPlayers(players) {
    try {
      // ⚠️ This clears table and re-inserts everything
      // (matches your old "overwrite DB" behavior)

      // Delete all existing rows
      const { error: deleteError } = await supabase
        .from("players")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000"); // delete all

      if (deleteError) throw deleteError;

      // Insert new players
      const { error: insertError } = await supabase
        .from("players")
        .insert(players);

      if (insertError) throw insertError;

      return true;
    } catch (err) {
      console.error("Failed to save players:", err);
      return false;
    }
  }

  return { getPlayers, setPlayers };
})();

window.PlayerDB = PlayerDB;
