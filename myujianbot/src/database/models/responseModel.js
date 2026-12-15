const supabase = require('../supabase');

class ResponseModel {
  async recordResponse(responseData) {
    const { data, error } = await supabase
      .from('user_responses')
      .insert([responseData])
      .select()
      .single();

    if (error) throw new Error(`Record response failed: ${error.message}`);
    return data;
  }

  async getSessionResponses(sessionId) {
    const { data, error } = await supabase
      .from('user_responses')
      .select(`*, users ( username, discord_id )`)
      .eq('session_id', sessionId);

    if (error) throw new Error(`Get session responses failed: ${error.message}`);
    return data;
  }

  async getUserHistory(userId, limit = 10) {
    const { data, error } = await supabase
      .from('user_responses')
      .select(`*, questions(module, sub_topic, difficulty)`)
      .eq('user_id', userId)
      .order('responded_at', { ascending: false })
      .limit(limit);

    if (error) throw new Error(`Get user history failed: ${error.message}`);
    return data;
  }
}

module.exports = new ResponseModel();
