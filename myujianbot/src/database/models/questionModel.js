const supabase = require('../supabase');

class QuestionModel {
  async getRandomQuestion(module, subTopic = null, difficulty = null) {
    let query = supabase.from('questions').select('*').eq('module', module);
    
    if (subTopic) {
      query = query.eq('sub_topic', subTopic);
    }
    if (difficulty) {
      query = query.eq('difficulty', difficulty);
    }

    const { data, error } = await query;
    if (error) throw new Error(`Fetch random question failed: ${error.message}`);
    
    if (!data || data.length === 0) return null;
    
    // Pick random from filtered list
    return data[Math.floor(Math.random() * data.length)];
  }

  async getQuestionById(id) {
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  async insertQuestion(questionData) {
    const { data, error } = await supabase
      .from('questions')
      .insert([questionData])
      .select()
      .single();
      
    if (error) throw new Error(`Insert question failed: ${error.message}`);
    return data;
  }

  async getQuestionCount(module, subTopic = null) {
    let query = supabase.from('questions').select('id', { count: 'exact', head: true }).eq('module', module);
    if(subTopic) {
      query = query.eq('sub_topic', subTopic);
    }
    const { count, error } = await query;
    if (error) throw new Error(`Count question failed: ${error.message}`);
    return count;
  }
}

module.exports = new QuestionModel();
