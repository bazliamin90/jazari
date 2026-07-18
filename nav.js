/* ============================================================
   nav.js — shared burger dropdown for cross-topic navigation
   Include with: <script src="nav.js"></script>
   Works with the tajwid reference sites (waqaf-dan-ibtida.html,
   waqaf-akhir.html, hukum-ra.html, ...). Injects its own styles
   and markup, so no HTML/CSS changes are needed on the page.
   ============================================================ */
(function(){

  // Registry of site pages. Add new entries here as new pages are built.
  var PAGES = [
    { file: 'ibnuljazari.html',       title: "Biodata Ibnu al-Jazari", arabic: "الإمام ابن الجزري" },
    { file: 'index.html',             title: "Hukum Ra'",              arabic: "باب الراءات" },
    { file: 'waqaf-dan-ibtida.html',  title: "Waqaf dan Ibtida'",      arabic: "الوقف والإبتداء" },
    { file: 'waqaf-akhir.html',       title: "Waqaf di Akhir Kalimah", arabic: "الوقف على آخر الكلمة" },
  ];

  var STYLE_ID = 'nav-js-styles';
  var css = [
    'nav{ position: sticky; }', /* ensure containing block for dropdown even if page CSS didn't set it */
    '.nav-burger-btn{',
    '  position:sticky; left:0; z-index:40;',
    '  display:flex; flex-direction:column; justify-content:center; align-items:center;',
    '  gap:4px; width:2.4rem; height:2.4rem; flex:none;',
    '  background:rgba(242,233,216,0.96); backdrop-filter:blur(6px);',
    '  border:none; cursor:pointer; padding:0; margin-right:.3rem;',
    '  box-shadow:6px 0 8px -6px rgba(20,15,5,0.25);',
    '}',
    '.nav-burger-btn span{',
    '  display:block; width:19px; height:2px; background:var(--teal-deep,#0D3B36);',
    '  transition:transform .25s ease, opacity .2s ease;',
    '}',
    '.nav-burger-btn.open span:nth-child(1){ transform:translateY(6px) rotate(45deg); }',
    '.nav-burger-btn.open span:nth-child(2){ opacity:0; }',
    '.nav-burger-btn.open span:nth-child(3){ transform:translateY(-6px) rotate(-45deg); }',
    '.nav-dropdown{',
    '  position:absolute; top:100%; left:.5rem; margin-top:.4rem;',
    '  min-width:250px; background:#fbf6ea; border:1px solid rgba(168,130,60,0.45);',
    '  box-shadow:0 10px 26px rgba(20,15,5,0.18);',
    '  opacity:0; visibility:hidden; transform:translateY(-6px);',
    '  transition:opacity .18s ease, transform .18s ease, visibility .18s;',
    '  z-index:80;',
    '}',
    '.nav-dropdown.open{ opacity:1; visibility:visible; transform:translateY(0); }',
    '.nav-search-wrap{ padding:.6rem .7rem .3rem; }',
    '.nav-search-input{',
    '  width:100%; box-sizing:border-box; font-family:"Lora", serif; font-size:.85rem;',
    '  padding:.45rem .6rem; border:1px solid rgba(168,130,60,0.5); background:#fff;',
    '  color:#211C14; outline:none;',
    '}',
    '.nav-search-input:focus{ border-color:#17564C; }',
    '.nav-dropdown-empty{',
    '  padding:.8rem 1rem 1rem; font-family:"Lora", serif; font-size:.85rem;',
    '  color:#4A4034; font-style:italic;',
    '}',
    '.nav-dropdown a.nd-hidden{ display:none; }',
    '.nav-dropdown-label{',
    '  font-family:"Jost", sans-serif; font-size:.65rem; letter-spacing:.14em; text-transform:uppercase;',
    '  color:#A8823C; padding:.7rem 1rem .3rem;',
    '}',
    '.nav-dropdown a{',
    '  display:block; padding:.6rem 1rem; text-decoration:none;',
    '  border-top:1px solid rgba(168,130,60,0.25);',
    '  font-family:"Lora", serif; color:#211C14; font-size:.9rem;',
    '  transition:background .15s ease;',
    '}',
    '.nav-dropdown a:hover{ background:#DCE7E1; }',
    '.nav-dropdown a.current{ color:#7A2430; font-weight:600; background:#F0DCDC; }',
    '.nav-dropdown a .nd-arabic{',
    '  display:block; direction:rtl; font-family:"Amiri", serif; font-size:.85rem;',
    '  color:#17564C; margin-top:.15rem;',
    '}'
  ].join('\n');

  function injectStyles(){
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = css;
    document.head.appendChild(style);
  }

  function currentFile(){
    var path = window.location.pathname.split('/').pop();
    return path || 'index.html';
  }

  function buildDropdown(){
    var dropdown = document.createElement('div');
    dropdown.className = 'nav-dropdown';
    dropdown.setAttribute('role', 'menu');

    // --- Search box ---
    var searchWrap = document.createElement('div');
    searchWrap.className = 'nav-search-wrap';
    var searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'nav-search-input';
    searchInput.placeholder = 'Cari topik...';
    searchInput.setAttribute('aria-label', 'Cari topik');
    searchWrap.appendChild(searchInput);
    dropdown.appendChild(searchWrap);

    var label = document.createElement('div');
    label.className = 'nav-dropdown-label';
    label.textContent = 'Topik Lain';
    dropdown.appendChild(label);

    var here = currentFile();
    var links = [];

    PAGES.forEach(function(page){
      var a = document.createElement('a');
      a.href = page.file;
      a.setAttribute('role', 'menuitem');
      if (page.file === here) a.classList.add('current');

      var titleSpan = document.createElement('span');
      titleSpan.textContent = page.title;
      a.appendChild(titleSpan);

      var arSpan = document.createElement('span');
      arSpan.className = 'nd-arabic';
      arSpan.textContent = page.arabic;
      a.appendChild(arSpan);

      // Combined lowercase text used for matching (Latin title + Arabic title).
      a.dataset.searchText = (page.title + ' ' + page.arabic).toLowerCase();

      dropdown.appendChild(a);
      links.push(a);
    });

    var emptyMsg = document.createElement('div');
    emptyMsg.className = 'nav-dropdown-empty';
    emptyMsg.textContent = 'Tiada topik dijumpai.';
    emptyMsg.style.display = 'none';
    dropdown.appendChild(emptyMsg);

    function applyFilter(){
      var q = searchInput.value.trim().toLowerCase();
      var visibleCount = 0;
      links.forEach(function(a){
        var match = !q || a.dataset.searchText.indexOf(q) !== -1;
        a.classList.toggle('nd-hidden', !match);
        if (match) visibleCount++;
      });
      label.style.display = q ? 'none' : '';
      emptyMsg.style.display = visibleCount === 0 ? '' : 'none';
    }

    searchInput.addEventListener('input', applyFilter);

    // Enter key jumps to the first visible match.
    searchInput.addEventListener('keydown', function(e){
      if (e.key === 'Enter'){
        var firstMatch = links.filter(function(a){ return !a.classList.contains('nd-hidden'); })[0];
        if (firstMatch) window.location.href = firstMatch.getAttribute('href');
      }
    });

    // Prevent the burger's outside-click / toggle handlers from swallowing clicks in the search box.
    searchWrap.addEventListener('click', function(e){ e.stopPropagation(); });

    dropdown._resetSearch = function(){
      searchInput.value = '';
      applyFilter();
    };
    dropdown._focusSearch = function(){
      searchInput.focus();
    };

    return dropdown;
  }

  function init(){
    var navInner = document.querySelector('nav .nav-inner');
    var navEl = document.querySelector('nav');
    if (!navInner || !navEl) return;

    injectStyles();

    var burger = document.createElement('button');
    burger.type = 'button';
    burger.className = 'nav-burger-btn';
    burger.setAttribute('aria-label', 'Buka menu navigasi');
    burger.setAttribute('aria-expanded', 'false');
    burger.innerHTML = '<span></span><span></span><span></span>';

    var dropdown = buildDropdown();

    // Burger goes leftmost, before the existing nav buttons.
    navInner.insertBefore(burger, navInner.firstChild);
    // Dropdown anchors to the nav bar itself, positioned under the burger.
    navEl.appendChild(dropdown);

    function closeDropdown(){
      dropdown.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      if (dropdown._resetSearch) dropdown._resetSearch();
    }
    function toggleDropdown(){
      var isOpen = dropdown.classList.toggle('open');
      burger.classList.toggle('open', isOpen);
      burger.setAttribute('aria-expanded', String(isOpen));
      if (isOpen && dropdown._focusSearch){
        // Wait a tick so the element is visible/focusable after the transition starts.
        setTimeout(dropdown._focusSearch, 30);
      } else if (!isOpen && dropdown._resetSearch){
        dropdown._resetSearch();
      }
    }

    burger.addEventListener('click', function(e){
      e.stopPropagation();
      toggleDropdown();
    });

    document.addEventListener('click', function(e){
      if (!dropdown.contains(e.target) && !burger.contains(e.target)){
        closeDropdown();
      }
    });

    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape') closeDropdown();
    });
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
