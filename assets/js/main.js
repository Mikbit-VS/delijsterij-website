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

    // Contactbalk onderaan het scherm, alleen zichtbaar op telefoons (zie main.css).
    // Op één plek opgebouwd zodat de gegevens op alle pagina's gelijk blijven.
    if (!document.querySelector('.contactbalk')) {
      var icoon = function (inhoud) {
        return (
          '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" ' +
          'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ' +
          'focusable="false">' + inhoud + '</svg>'
        );
      };
      var hoorn =
        'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z';
      var knoppen = [
        {
          href: 'tel:+31629510590',
          label: 'Bellen',
          aria: 'Bel De Lijsterij: 06 – 29 510 590',
          svg: icoon('<path d="' + hoorn + '"/>'),
        },
        {
          href: 'https://wa.me/31629510590?text=Hallo%20Karolien%2C%20ik%20heb%20een%20vraag%20over%20het%20inlijsten%20van%20',
          label: 'WhatsApp',
          aria: 'Stuur een WhatsApp-bericht (opent WhatsApp)',
          extern: true,
          svg: icoon(
            '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>' +
              '<path d="' + hoorn + '" transform="translate(7.6 7.3) scale(0.38)" stroke-width="3.6"/>'
          ),
        },
        {
          href: 'https://www.google.com/maps/search/?api=1&query=Dinsdagse%20Wetering%208a%2C%202215%20EP%20Voorhout',
          label: 'Route',
          aria: 'Route naar Dinsdagse Wetering 8a, Voorhout (opent Google Maps)',
          extern: true,
          svg: icoon('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>'),
        },
        {
          href: 'mailto:info@delijsterij.nl',
          label: 'Mail',
          aria: 'Mail naar info@delijsterij.nl',
          svg: icoon(
            '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>'
          ),
        },
      ];
      var balk = document.createElement('div');
      balk.setAttribute('role', 'navigation');
      balk.className = 'contactbalk';
      balk.setAttribute('aria-label', 'Snel contact');
      balk.innerHTML = knoppen
        .map(function (k) {
          return (
            '<a href="' + k.href + '" aria-label="' + k.aria + '"' +
            (k.extern ? ' target="_blank" rel="noopener"' : '') +
            '>' + k.svg + '<span>' + k.label + '</span></a>'
          );
        })
        .join('');
      document.body.appendChild(balk);
      document.body.classList.add('heeft-contactbalk');
    }

    // Telefoon: fotogalerijen als veegrij (zie main.css, VEEGRIJ). Hier alleen de
    // hint eronder, zodat duidelijk is dat er meer foto's zijn.
    document
      .querySelectorAll('.image-mosaic, .portfolio-gallery-grid, .portfolio-archive-band, .portfolio-delicate-lead__frames, .intro-photo-grid')
      .forEach(function (rij) {
        if (rij.children.length < 2 || rij.nextElementSibling && rij.nextElementSibling.classList.contains('veeg-hint')) return;
        var hint = document.createElement('p');
        hint.className = 'veeg-hint';
        hint.setAttribute('aria-hidden', 'true');
        hint.textContent = 'Veeg voor meer →';
        rij.insertAdjacentElement('afterend', hint);
      });

    // Telefoon: lange teksten inklappen achter "Lees meer" (zie main.css, INKLAPPEN).
    // Per blok: de eerste alinea blijft staan, de rest klapt in. Zonder JavaScript
    // blijft alles open. [blok, tekstdeel, knoptekst met naam van de kunstenaar?]
    var inklapRegels = [
      ['.artist-section', '.portfolio-feature-copy', true],
      ['#portfolio-selectie', '.portfolio-feature-copy', false],
      ['.page-intro', '.story-copy', false],
    ];
    var inklapNr = 0;
    inklapRegels.forEach(function (regel) {
      document.querySelectorAll(regel[0]).forEach(function (blok) {
        var tekst = blok.querySelector(regel[1]);
        if (!tekst || tekst.querySelectorAll(':scope > p').length < 2 && !blok.querySelector('.story-card')) return;
        document.body.classList.add('inklap-actief');
        blok.classList.add('inklap-blok');
        tekst.classList.add('inklap-tekst');
        var i = inklapNr++;
        var naamEl = regel[2] ? tekst.querySelector('.section-eyebrow') : null;
        var naam = naamEl ? naamEl.textContent.trim() : '';
        var id = 'inklap-' + (i + 1);
        blok.id = blok.id || id;
        var knop = document.createElement('button');
        knop.type = 'button';
        knop.className = 'inklap-knop';
        knop.setAttribute('aria-expanded', 'false');
        knop.setAttribute('aria-controls', blok.id);
        var zet = function (open) {
          blok.classList.toggle('is-open', open);
          knop.setAttribute('aria-expanded', String(open));
          knop.textContent = open ? 'Minder tonen' : 'Lees meer' + (naam ? ' over ' + naam.split(' ')[0] : '');
        };
        zet(false);
        knop.addEventListener('click', function () {
          var open = !blok.classList.contains('is-open');
          zet(open);
          if (!open) blok.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        tekst.appendChild(knop);
      });
    });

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
