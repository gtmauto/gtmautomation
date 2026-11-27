
    /* কপি বোতাম — clipboard API, না পেলে textarea দিয়ে */
    (function () {
      async function copyText(text, btn) {
        if(btn.disabled)return;
        btn.disabled=true;
        const old=btn.textContent;
        try{
          if(!legacyCopy(text))await navigator.clipboard.writeText(text);
          btn.textContent='Copied ✓';
        }catch{
          btn.textContent='Select the text and copy it';
        }
        setTimeout(()=>{btn.textContent=old;btn.disabled=false},1800);
      }
      function legacyCopy(text) {
        var t = document.createElement('textarea'), ok = false; t.value = text; t.setAttribute('readonly', '');
        t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; } document.body.removeChild(t);
        return ok;
      }
      var cards = document.querySelectorAll('.ra-card');
      document.querySelectorAll('.ra-copy[data-copy]').forEach(function (b) {
        b.addEventListener('click', function () { copyText(b.getAttribute('data-copy'), b); });
      });
      var all = document.getElementById('ra-copy-all');
      if (all) all.addEventListener('click', function () {
        var out = [];
        cards.forEach(function (c, i) {
          var q = c.querySelector('h3').textContent.replace(/^\s*[0-9]+\.\s*/, '');
          out.push((i + 1) + '. ' + q + '\n' + c.querySelector('.ra-copy').getAttribute('data-copy'));
        });
        copyText(out.join('\n\n'), all);
      });
    })();
  
