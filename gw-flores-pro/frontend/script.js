// Menu móvel
const toggle = document.getElementById('menuToggle');
const menu = document.getElementById('mainMenu');
toggle?.addEventListener('click', ()=> menu.classList.toggle('open'));

// Ano automático no rodapé
document.getElementById('year').textContent = new Date().getFullYear();

// UTM simples nos links do WhatsApp
function addUTM(){
  const params = new URLSearchParams({utm_source:'site',utm_medium:'whatsapp',utm_campaign:'orcamento'});
  document.querySelectorAll('a[href*="wa.me"]').forEach(a=>{
    a.href += (a.href.includes('?')?'&':'?') + params.toString();
  });
}
addUTM();

// Envio do formulário de orçamento via WhatsApp
document.getElementById('budgetForm')?.addEventListener('submit', function(e){
  e.preventDefault();
  const nome=this.nome.value.trim();
  const servico=this.servico.value;
  const mensagem=this.mensagem.value.trim();
  const texto=`Olá GW Flores Shopping!%0A%0ANome: ${nome}%0AServiço: ${servico}%0AMensagem: ${mensagem}`;
  window.open(`https://wa.me/5535998560287?text=${texto}`,'_blank');
});


// ===== Orçamentos: envio para backend + e-mail =====
const form = document.getElementById('budgetForm');
const info = document.getElementById('formInfo');
form?.addEventListener('submit', async (e)=>{
  e.preventDefault();
  info.textContent = 'Enviando...';
  const data = Object.fromEntries(new FormData(form).entries());
  try{
    const res = await fetch('/api/budgets', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(data)
    });
    if(!res.ok) throw new Error('Falha ao enviar');
    info.textContent = 'Enviado com sucesso! Em breve entraremos em contato.';
    form.reset();
  }catch(err){
    info.textContent = 'Não foi possível enviar agora. Tente novamente.';
  }
});

// WhatsApp: mantém envio manual com os campos atuais
document.getElementById('btnWhats')?.addEventListener('click', ()=>{
  const nome = form.nome.value.trim();
  const servico = form.servico.value;
  const telefone = form.telefone.value.trim();
  const mensagem = form.mensagem.value.trim();
  const texto = `Olá GW Flores Shopping!%0A%0ANome: ${nome}%0ATelefone: ${telefone}%0AServiço: ${servico}%0AMensagem: ${mensagem}`;
  window.open(`https://wa.me/5535998560287?text=${texto}`,'_blank');
});
