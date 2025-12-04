// Simple zero-backend supportive chatbot
(function(){
  const chat = document.getElementById('chat');
  const form = document.getElementById('chatForm');
  const input = document.getElementById('input');
  const sendBtn = document.getElementById('sendBtn');

  const MAX_LENGTH = 600;

  // Utility: escape HTML to prevent injection when rendering
  function escapeHTML(s){
    return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
  }

  // Save/load conversation to localStorage (autosave)
  function saveConversation(){
    const nodes = Array.from(chat.querySelectorAll('.message')).map(n=>({who:n.dataset.who,text:n.innerText}));
    localStorage.setItem('peer:conv', JSON.stringify(nodes));
  }
  function loadConversation(){
    const raw = localStorage.getItem('peer:conv');
    if(!raw) return;
    try{
      const nodes = JSON.parse(raw);
      nodes.forEach(n=>renderMessage(n.text,n.who,false));
    }catch(e){console.warn(e)}
  }

  // Render message in UI
  function renderMessage(text, who='bot', animate=true){
    const el = document.createElement('div');
    el.className = 'message ' + (who==='user'?'user':'bot');
    el.dataset.who = who;
    el.textContent = text;
    if(animate) el.classList.add('new');
    chat.appendChild(el);
    // show animation
    requestAnimationFrame(()=>{
      if(animate) el.classList.add('show');
      chat.scrollTop = chat.scrollHeight;
    });
    saveConversation();
  }

  // Basic supportive bot logic (no backend). Keep responses general and safe.
  function botRespond(userText){
    const text = userText.toLowerCase();
    const responses = [];
    if(/sad|down|depress|hopeless|miserable/.test(text)){
      responses.push("I'm sorry you're feeling that way. That's really hard. It's okay to feel like this.");
      responses.push("Would you like a grounding exercise or resources for talking to someone right now?");
    } else if(/anx|nerv|worried|panic/.test(text)){
      responses.push("It sounds like your mind is busy and tense. Try taking a slow breath with me: breathe in for 4, out for 6.");
      responses.push("If you'd like, I can share calming techniques or campus support options.");
    } else if(/stress|overwhelm|busy|burnout/.test(text)){
      responses.push("You're doing your best in a lot of tough circumstances. Small breaks matter — what helps you recharge?");
    } else if(/help|support|talk|counsel/.test(text)){
      responses.push("If you want to talk to someone on campus, I can help you find the right resource. Would that help?");
    } else if(/hello|hi|hey/.test(text)){
      responses.push("Hi — I'm here to listen. How are you feeling today?");
    } else if(text.trim()===''){
      responses.push("No worries — take your time. Share a little when you're ready.");
    } else {
      responses.push("Thank you for sharing. I hear you. Can you tell me more, or would you like a gentle coping suggestion?");
    }

    // Send responses one after another with a small typing delay
    let i = 0;
    function next(){
      if(i >= responses.length) return;
      const r = responses[i++];
      // typing delay proportional to length
      const delay = Math.min(1200 + r.length * 12, 2200);
      sendTyping(true);
      setTimeout(()=>{
        sendTyping(false);
        renderMessage(r,'bot',true);
      }, delay);
      setTimeout(next, delay + 300);
    }
    next();
  }

  // small typing indicator (accessible)
  function sendTyping(show){
    let el = document.querySelector('.typing');
    if(show){
      if(!el){
        el = document.createElement('div');
        el.className = 'message bot typing';
        el.textContent = 'PeerSupportBot is typing…';
        chat.appendChild(el);
        chat.scrollTop = chat.scrollHeight;
      }
    } else {
      if(el) el.remove();
    }
  }

  // Input validation and handling
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    let val = input.value || '';
    val = val.trim();
    if(!val){
      renderMessage('It can be hard to start — even a few words help.','bot');
      input.value = '';
      return;
    }
    if(val.length > MAX_LENGTH){
      renderMessage('That was a lot — try sending a shorter message (under 600 chars).','bot');
      return;
    }
    // render user message safely
    renderMessage(val,'user');
    input.value = '';
    // small debounce to prevent rapid-fire
    sendBtn.disabled = true;
    setTimeout(()=>sendBtn.disabled=false, 700);
    // bot responds
    botRespond(val);
  });

  // accessibility: press Enter to send (Shift+Enter for newline)
  input.addEventListener('keydown', (e)=>{
    if(e.key === 'Enter' && !e.shiftKey){
      e.preventDefault();
      form.requestSubmit();
    }
  });

  // Load saved conversation
  loadConversation();

  // expose a small API for testing in console
  window.PeerSupportBot = {renderMessage, botRespond, saveConversation};

})();
