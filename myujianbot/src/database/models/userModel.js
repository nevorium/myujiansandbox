const supabase = require('../supabase');

class UserModel {
  async findOrCreate(discordId, username) {
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('discord_id', discordId)
      .single();

    if (existingUser) return existingUser;

    const { data: newUser, error } = await supabase
      .from('users')
      .insert([{ discord_id: discordId, username }])
      .select()
      .single();

    if (error) throw new Error(`User creation failed: ${error.message}`);
    return newUser;
  }

  async updateScore(discordId, scoreIncrement, isCorrect) {
    const { data: _user, error: getErr } = await supabase
      .from('users')
      .select('total_score, total_correct, total_answered')
      .eq('discord_id', discordId)
      .single();

    if (getErr) throw new Error(`Fetch user failed: ${getErr.message}`);

    const newScore = _user.total_score + scoreIncrement;
    const newCorrect = _user.total_correct + (isCorrect ? 1 : 0);
    const newAnswered = _user.total_answered + 1;
    const newAccuracy = (newCorrect / newAnswered) * 100;

    const { data: updatedUser, error: updateErr } = await supabase
      .from('users')
      .update({
        total_score: newScore,
        total_correct: newCorrect,
        total_answered: newAnswered,
        accuracy_rate: newAccuracy,
        updated_at: new Date().toISOString()
      })
      .eq('discord_id', discordId)
      .select()
      .single();

    if (updateErr) throw new Error(`Update user failed: ${updateErr.message}`);
    return updatedUser;
  }

  async getProfile(discordId) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('discord_id', discordId)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 is not found
    return data;
  }
}

module.exports = new UserModel();
