(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var navs = document.querySelectorAll('nav[aria-label="Hoofdnavigatie"]');

    navs.forEach(function (nav) {
      var toggle = nav.querySelector('.nav-menu-toggle');
      if (!toggle) return;

      var closeMenu = function () {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
      };

      toggle.addEventListener('click', function () {
        var isOpen = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Sluit menu' : 'Open menu');
      });

      nav.querySelectorAll('.nav-links a').forEach(function (link) {
        link.addEventListener('click', function () {
          if (window.innerWidth <= 1100) {
            closeMenu();
          }
        });
      });

      document.addEventListener('click', function (event) {
        if (!nav.contains(event.target) && window.innerWidth <= 1100) {
          closeMenu();
        }
      });

      window.addEventListener('resize', function () {
        if (window.innerWidth > 1100) {
          closeMenu();
        }
      });
    });

    var params = new URLSearchParams(window.location.search);
    if (params.has('workshop')) {
      var contact = document.getElementById('contact');
      var ta = document.getElementById('bericht');
      var cat = document.getElementById('categorie');

      if (cat) {
        cat.value = 'workshop';
      }
      if (ta && !ta.value.trim()) {
        ta.value = 'Ik heb een vraag over de workshops bij De Lijsterij:\n\n';
      }
      if (contact) {
        contact.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (ta) {
        requestAnimationFrame(function () {
          ta.focus({ preventScroll: true });
        });
      }
    }

    // Form submit verloopt server-side via action="contact-form.php" method="POST".

    // Foto's bij het contactformulier: maximaal 3, in de browser verkleind tot
    // hooguit 1600 px als JPEG, zodat de upload klein blijft. Lukt verkleinen
    // niet (oude browser, onbekend formaat), dan gaat het origineel mee en
    // controleert de server de grootte.
    var fotoInput = document.getElementById('fotos');
    var fotoHint = document.getElementById('fotos-hint');
    if (fotoInput && fotoHint) {
      var MAX_FOTOS = 3;
      var MAX_ZIJDE = 1600;
      var MAX_BYTES = 5 * 1024 * 1024;
      var hintStandaard = fotoHint.textContent.trim();
      var fotoForm = fotoInput.form;
      var bezig = false;

      var zetHint = function (tekst, isFout) {
        fotoHint.textContent = tekst;
        fotoHint.classList.toggle('is-error', !!isFout);
      };

      var verklein = function (file) {
        return new Promise(function (resolve) {
          if (!/^image\/(jpeg|png|webp)$/.test(file.type) || !window.URL) {
            resolve(file);
            return;
          }
          var url = URL.createObjectURL(file);
          var img = new Image();
          img.onload = function () {
            var schaal = Math.min(1, MAX_ZIJDE / Math.max(img.naturalWidth, img.naturalHeight));
            if (schaal === 1 && file.size <= 600 * 1024) {
              URL.revokeObjectURL(url);
              resolve(file);
              return;
            }
            var canvas = document.createElement('canvas');
            canvas.width = Math.round(img.naturalWidth * schaal);
            canvas.height = Math.round(img.naturalHeight * schaal);
            var ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            canvas.toBlob(
              function (blob) {
                if (!blob || blob.size >= file.size) {
                  resolve(file);
                  return;
                }
                var naam = file.name.replace(/\.[^.]+$/, '') + '.jpg';
                try {
                  resolve(new File([blob], naam, { type: 'image/jpeg' }));
                } catch (e) {
                  resolve(file);
                }
              },
              'image/jpeg',
              0.82
            );
          };
          img.onerror = function () {
            URL.revokeObjectURL(url);
            resolve(file);
          };
          img.src = url;
        });
      };

      fotoInput.addEventListener('change', function () {
        var gekozen = Array.prototype.slice.call(fotoInput.files || []);
        if (!gekozen.length) {
          zetHint(hintStandaard, false);
          return;
        }
        var teVeel = gekozen.length > MAX_FOTOS;
        gekozen = gekozen.slice(0, MAX_FOTOS);
        bezig = true;
        zetHint("Foto's worden voorbereid…", false);

        Promise.all(gekozen.map(verklein)).then(function (bestanden) {
          bezig = false;
          if (typeof DataTransfer === 'function') {
            try {
              var dt = new DataTransfer();
              bestanden.forEach(function (f) {
                dt.items.add(f);
              });
              fotoInput.files = dt.files;
            } catch (e) {
              bestanden = Array.prototype.slice.call(fotoInput.files || []);
            }
          }
          var teGroot = bestanden.some(function (f) {
            return f.size > MAX_BYTES;
          });
          if (teGroot || (teVeel && (fotoInput.files || []).length > MAX_FOTOS)) {
            fotoInput.value = '';
            zetHint(
              teGroot
                ? 'Deze foto is te groot (maximaal 5 MB). Kies een kleinere foto.'
                : "Kies maximaal 3 foto's.",
              true
            );
            return;
          }
          var aantal = (fotoInput.files || bestanden).length;
          zetHint(
            (aantal === 1 ? '1 foto' : aantal + " foto's") +
              ' toegevoegd.' +
              (teVeel ? " Alleen de eerste 3 foto's worden meegestuurd." : ''),
            false
          );
        });
      });

      if (fotoForm) {
        fotoForm.addEventListener('submit', function (e) {
          if (bezig) {
            e.preventDefault();
            zetHint("Een moment, de foto's worden nog voorbereid…", false);
          }
        });
      }
    }
  });
})();
