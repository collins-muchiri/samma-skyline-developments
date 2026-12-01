/* Supabase integration layer. Load supabase-js v2 before this file. */
(function(){
  const cfg=window.SAMMA_CONFIG||{};
  const configured=cfg.supabaseUrl?.startsWith("https://") && cfg.supabaseAnonKey && !cfg.supabaseAnonKey.includes("PASTE_YOUR");
  window.SammaBackend={
    configured,
    client: configured && window.supabase ? window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey) : null,
    async signIn(email,password){
      if(!this.client) throw new Error("Backend is not configured. Add your Supabase URL and anon key.");
      const {data,error}=await this.client.auth.signInWithPassword({email,password});
      if(error) throw error; return data;
    },
    async signOut(){if(this.client) await this.client.auth.signOut();},
    async requireAdmin(){
      if(!this.client) return {configured:false,user:null};
      const {data:{user},error}=await this.client.auth.getUser();
      if(error||!user) return {configured:true,user:null};
      const {data:profile}=await this.client.from("profiles").select("role,full_name").eq("id",user.id).single();
      if(!profile||!["admin","manager","agent"].includes(profile.role)) return {configured:true,user:null};
      return {configured:true,user,profile};
    },
    async listProperties(){
      if(!this.client) throw new Error("Backend is not configured.");
      const {data,error}=await this.client.from("properties").select("*").order("created_at",{ascending:false});
      if(error) throw error; return data;
    },
    async saveProperty(payload,id){
      if(!this.client) throw new Error("Backend is not configured.");
      const result=id?await this.client.from("properties").update(payload).eq("id",id).select().single():await this.client.from("properties").insert(payload).select().single();
      if(result.error) throw result.error; return result.data;
    },
    async deleteProperty(id){
      const {error}=await this.client.from("properties").delete().eq("id",id);if(error)throw error;
    },
    async listEnquiries(){
      const {data,error}=await this.client.from("enquiries").select("*").order("created_at",{ascending:false});
      if(error)throw error;return data;
    },
    async createEnquiry(payload){
      if(!this.client) throw new Error("Enquiry service is not configured.");
      const {data,error}=await this.client.from("enquiries").insert(payload).select().single();
      if(error)throw error;return data;
    }
  };
})();
