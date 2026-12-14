(function(){
  const $ = id => document.getElementById(id);
  const TRUCK_YD = 12;
  function calc(){
    const L = parseFloat($('cLen').value)||0, W = parseFloat($('cWid').value)||0, D = parseFloat($('cDep').value)||0;
    const opt = $('cMat').selectedOptions[0];
    const density = parseFloat(opt.value), price = parseFloat(opt.dataset.price);
    const yd = (L*W*(D/12)/27)*1.1;
    const tons = yd*density;
    const loads = yd>0 ? Math.ceil(yd/TRUCK_YD) : 0;
    $('oYd').textContent = yd.toFixed(1);
    $('oTn').textContent = tons.toFixed(1);
    $('oLd').textContent = loads;
    $('oPr').textContent = '$' + Math.round(yd*price).toLocaleString();
  }
  ['cLen','cWid','cDep','cMat'].forEach(id => $(id).addEventListener('input', calc));
  calc();

  $('calcQuote').addEventListener('click', () => {
    const name = $('cMat').selectedOptions[0].textContent;
    const yd = Math.ceil(parseFloat($('oYd').textContent));
    const sel = $('qMat');
    for (const o of sel.options) if (o.textContent === name) sel.value = o.value;
    if (yd > 0) $('qQty').value = yd;
  });

  const form = $('quoteForm'), msg = $('formMsg');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('qName'), phone = $('qPhone');
    const bad = [name, phone].filter(f => !f.value.trim());
    [name, phone].forEach(f => f.setAttribute('aria-invalid', bad.includes(f)));
    if (bad.length){
      msg.className = 'form-msg err';
      msg.textContent = 'Please add your name and phone so we can call you back.';
      bad[0].focus();
      return;
    }
    msg.className = 'form-msg ok';
    msg.textContent = 'Thanks, ' + name.value.trim().split(' ')[0] + ' — we got it. Expect a call or text within one business hour.';
    form.querySelector('button[type=submit]').disabled = true;
  });
})();
