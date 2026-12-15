const supabase = require('../supabase');

class SessionModel {
  async createSession(sessionData) {
    const { data, error } = await supabase
      .from('quiz_sessions')
      .insert([sessionData])
      .select()
      .single();

    if (error) throw new Error(`Create session failed: ${error.message}`);
    return data;
  }

  async endSession(id) {
    const { data, error } = await supabase
      .from('quiz_sessions')
      .update({ status: 'completed', ended_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`End session failed: ${error.message}`);
    return data;
  }

  async getActiveSession(channelId) {
    const { data, error } = await supabase
      .from('quiz_sessions')
      .select('*')
      .eq('channel_id', channelId)
      .eq('status', 'active')
      .order('started_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data; // will be undefined/null if no active session
  }
}

module.exports = new SessionModel();
