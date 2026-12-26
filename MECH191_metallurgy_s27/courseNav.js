/*
 * courseNav.js - links Course Topics, slides, visualizations, references and handouts together.
 * -------------------------------------------------------------------------------------------
 * It draws three things:
 *   1. On courseTopics.html: a "For this part" row at the top of every part.
 *   2. On resources.html (Visualizations & References): the full list, grouped by unit and part.
 *   3. On each visualization and reference page: a "Where this fits" line at the top.
 *
 * TO CHANGE A LINK, edit the lists below. Nothing else needs to be touched.
 *
 * TO ADD A PAGE:
 *   1. Add it to PAGES:   'V/file_name': ['Short name', 'week-7', ['V/related_page', 'R/related_page']],
 *      V = Visualizations folder, R = referencePages folder. The .html is left off.
 *      The second item is the part it belongs to. The third is up to three related pages.
 *   2. Add it to that part in PARTS so it shows on Course Topics and on the Visualizations & References page.
 *   3. On the new page, put this line right after <body>:
 *      <script src="../courseNav.js"></script>
 */
(function () {
  'use strict';

  var UNITS = {
    0: 'All Units',
    1: 'Foundations',
    2: 'Metal Families',
    3: 'Testing, Inspection & Quality',
    4: 'Manufacturing Processes',
    5: 'Keeping Metal in Service'
  };

  /* Each part: unit, part number, title, first slide page, visualizations, references */
  var PARTS = {
    'week-1':  [1, 1, 'Atomic Structure & Bonding', 6,
                ['V/periodic_table_interact', 'V/crystal_structures', 'V/grain_boundaries'], []],
    'week-2':  [1, 2, 'Mechanical Properties & Behavior', 17,
                ['V/stress_strain_curve', 'V/grain_boundaries', 'V/hot_cold_working'], []],
    'week-4':  [2, 1, 'Carbon & Alloy Steels', 7,
                ['V/iron_carbon_phase_diagram'], ['R/aisi_sae_codes', 'R/cct_diagrams']],
    'week-5':  [2, 2, 'Stainless Steels & Cast Irons', 24,
                [], ['R/pren_stainless_steel']],
    'week-6':  [2, 3, 'Nonferrous Metals & Phase Diagrams', 39,
                ['V/iron_carbon_phase_diagram', 'V/corrosion'],
                ['R/aluminum_designation', 'R/copper_brass_bronze_codes', 'R/titanium_grades']],
    'week-7':  [3, 1, 'Mechanical Testing Methods', 7,
                ['V/stress_strain_curve', 'V/tensile_test_lab'],
                ['R/hardness_scales', 'R/impact_fatigue_testing']],
    'week-8':  [3, 2, 'Non-Destructive Testing Methods', 19,
                [], ['R/ndt_methods', 'R/defect_recognition']],
    'week-9':  [3, 3, 'Quality Standards & Inspection', 31,
                [], ['R/quality_standards', 'R/inspection_documentation']],
    'week-10': [4, 1, 'Casting Processes & Defect Recognition', 8,
                ['V/solidification', 'V/sand_casting', 'V/die_casting', 'V/investment_casting'],
                ['R/casting_defects']],
    'week-11': [4, 2, 'Metal Forming Processes', 21,
                ['V/hot_cold_working', 'V/forging', 'V/extrusion', 'V/tube_drawing',
                 'V/forming_limit_diagrams', 'V/forming_defects'], []],
    'week-12': [4, 3, 'Machining', 34,
                ['V/cutting_chip_formation', 'V/turning_milling'], []],
    'week-13': [4, 4, 'Powder Metallurgy', 47,
                ['V/powder_metallurgy', 'V/atomization', 'V/sintering', 'V/process_selection'],
                ['R/sintering', 'R/mim_hip', 'R/am_additive', 'R/pm_defects']],
    'week-14': [5, 1, 'Welding Processes', 7,
                ['V/smaw', 'V/gmaw', 'V/gtaw', 'V/fcaw'],
                ['R/welding_fundamentals', 'R/welding_twi_esab', 'R/gmaw_mig_guide',
                 'R/d1_1_filler_metals', 'R/preheat_interpass', 'R/weld_symbols']],
    'week-15': [5, 2, 'Weld Metallurgy & Failure', 20,
                ['V/weld_microstructure_haz', 'V/weld_cracking_types',
                 'V/fracture_surface_reading', 'V/sem_fractography'],
                ['R/esab_welding_metallurgy', 'R/hic_hydrogen_cracking', 'R/failure_analysis']],
    'week-16': [5, 3, 'Corrosion & Course Wrap-Up', 33,
                ['V/corrosion'], ['R/corrosion_protection_guide', 'R/pren_stainless_steel']],
    'skills':  [0, 0, 'Used in every unit', 0,
                [], ['R/ppe_guide', 'R/key_terms_glossary', 'R/microscope_etchants', 'R/etchant_sds']]
  };

  /* Each page: short name, part it belongs to, related pages */
  var PAGES = {
    'V/periodic_table_interact':    ['Periodic Table', 'week-1', ['V/crystal_structures', 'V/grain_boundaries']],
    'V/crystal_structures':         ['Crystal Structures', 'week-1', ['V/grain_boundaries', 'V/periodic_table_interact']],
    'V/grain_boundaries':           ['Grain Boundaries', 'week-1', ['V/crystal_structures', 'V/hot_cold_working', 'V/solidification']],
    'V/iron_carbon_phase_diagram':  ['Iron-Carbon Phase Diagram', 'week-6', ['R/cct_diagrams', 'R/aisi_sae_codes']],
    'V/stress_strain_curve':        ['Stress-Strain Curve', 'week-7', ['V/tensile_test_lab', 'R/hardness_scales']],
    'V/tensile_test_lab':           ['Tensile Test Simulator', 'week-7', ['V/stress_strain_curve', 'R/hardness_scales']],
    'V/solidification':             ['Solidification', 'week-10', ['V/sand_casting', 'V/grain_boundaries', 'R/casting_defects']],
    'V/sand_casting':               ['Sand Casting', 'week-10', ['V/die_casting', 'V/investment_casting', 'R/casting_defects']],
    'V/die_casting':                ['Die Casting', 'week-10', ['V/sand_casting', 'V/investment_casting', 'R/casting_defects']],
    'V/investment_casting':         ['Investment Casting', 'week-10', ['V/sand_casting', 'V/die_casting', 'R/casting_defects']],
    'V/hot_cold_working':           ['Hot vs. Cold Working', 'week-11', ['V/forging', 'V/grain_boundaries', 'V/forming_defects']],
    'V/forging':                    ['Forging', 'week-11', ['V/hot_cold_working', 'V/forming_defects']],
    'V/extrusion':                  ['Extrusion', 'week-11', ['V/tube_drawing', 'V/hot_cold_working', 'V/forming_defects']],
    'V/tube_drawing':               ['Tube & Pipe Drawing', 'week-11', ['V/extrusion', 'V/hot_cold_working', 'V/forming_defects']],
    'V/forming_limit_diagrams':     ['Forming Limit Diagrams', 'week-11', ['V/forming_defects', 'V/stress_strain_curve']],
    'V/forming_defects':            ['Forming Defects', 'week-11', ['V/forming_limit_diagrams', 'R/defect_recognition', 'R/ndt_methods']],
    'V/cutting_chip_formation':     ['Cutting & Chip Formation', 'week-12', ['V/turning_milling']],
    'V/turning_milling':            ['Turning & Milling', 'week-12', ['V/cutting_chip_formation']],
    'V/powder_metallurgy':          ['Powder Metallurgy Overview', 'week-13', ['V/atomization', 'V/sintering', 'R/pm_defects']],
    'V/atomization':                ['Atomization', 'week-13', ['V/powder_metallurgy', 'V/sintering', 'R/am_additive']],
    'V/sintering':                  ['Sintering Animation', 'week-13', ['R/sintering', 'V/powder_metallurgy', 'R/pm_defects']],
    'V/process_selection':          ['Process Selection', 'week-13', ['V/sand_casting', 'V/forging', 'V/powder_metallurgy']],
    'V/smaw':                       ['SMAW (Stick)', 'week-14', ['R/welding_fundamentals', 'R/d1_1_filler_metals', 'R/preheat_interpass']],
    'V/gmaw':                       ['GMAW (MIG)', 'week-14', ['R/gmaw_mig_guide', 'V/fcaw', 'R/welding_fundamentals']],
    'V/gtaw':                       ['GTAW (TIG)', 'week-14', ['R/welding_twi_esab', 'R/welding_fundamentals']],
    'V/fcaw':                       ['FCAW (Flux-Cored)', 'week-14', ['V/gmaw', 'R/d1_1_filler_metals', 'R/welding_fundamentals']],
    'V/weld_microstructure_haz':    ['Weld Microstructure & HAZ', 'week-15', ['R/esab_welding_metallurgy', 'V/weld_cracking_types', 'R/preheat_interpass']],
    'V/weld_cracking_types':        ['Weld Cracking Types', 'week-15', ['R/hic_hydrogen_cracking', 'V/weld_microstructure_haz', 'R/preheat_interpass']],
    'V/fracture_surface_reading':   ['Reading Fracture Surfaces', 'week-15', ['V/sem_fractography', 'R/failure_analysis', 'R/impact_fatigue_testing']],
    'V/sem_fractography':           ['SEM Fractography', 'week-15', ['V/fracture_surface_reading', 'R/failure_analysis']],
    'V/corrosion':                  ['Corrosion', 'week-16', ['R/corrosion_protection_guide', 'R/pren_stainless_steel']],

    'R/aisi_sae_codes':             ['AISI/SAE Steel Codes', 'week-4', ['V/iron_carbon_phase_diagram', 'R/cct_diagrams']],
    'R/cct_diagrams':               ['CCT Diagrams', 'week-4', ['V/iron_carbon_phase_diagram', 'R/hardness_scales']],
    'R/pren_stainless_steel':       ['Stainless Steel PREN', 'week-16', ['V/corrosion', 'R/corrosion_protection_guide']],
    'R/aluminum_designation':       ['Aluminum Designations', 'week-6', ['R/copper_brass_bronze_codes', 'R/titanium_grades']],
    'R/copper_brass_bronze_codes':  ['Copper, Brass & Bronze Codes', 'week-6', ['R/aluminum_designation', 'R/titanium_grades']],
    'R/titanium_grades':            ['Titanium Grades', 'week-6', ['R/aluminum_designation', 'R/copper_brass_bronze_codes']],
    'R/hardness_scales':            ['Hardness Scales', 'week-7', ['V/tensile_test_lab', 'V/stress_strain_curve']],
    'R/impact_fatigue_testing':     ['Impact & Fatigue Testing', 'week-7', ['V/fracture_surface_reading', 'V/stress_strain_curve']],
    'R/ndt_methods':                ['NDT Methods', 'week-8', ['R/defect_recognition', 'R/inspection_documentation']],
    'R/defect_recognition':         ['Defect Recognition', 'week-8', ['R/ndt_methods', 'R/casting_defects', 'V/weld_cracking_types']],
    'R/quality_standards':          ['Quality Standards & Codes', 'week-9', ['R/inspection_documentation', 'R/ndt_methods']],
    'R/inspection_documentation':   ['Inspection Documentation', 'week-9', ['R/quality_standards', 'R/hardness_scales']],
    'R/casting_defects':            ['Casting Defects', 'week-10', ['V/sand_casting', 'V/solidification', 'R/ndt_methods']],
    'R/sintering':                  ['Sintering Reference', 'week-13', ['V/sintering', 'V/powder_metallurgy', 'R/pm_defects']],
    'R/mim_hip':                    ['Metal Injection Molding & HIP', 'week-13', ['V/powder_metallurgy', 'R/sintering', 'R/am_additive']],
    'R/am_additive':                ['Additive Manufacturing', 'week-13', ['V/atomization', 'R/mim_hip', 'V/process_selection']],
    'R/pm_defects':                 ['Powder Metallurgy Defects', 'week-13', ['V/powder_metallurgy', 'R/sintering', 'R/ndt_methods']],
    'R/welding_fundamentals':       ['Welding Fundamentals', 'week-14', ['R/weld_symbols', 'R/welding_twi_esab', 'V/smaw']],
    'R/welding_twi_esab':           ['Welding Process Guide', 'week-14', ['R/welding_fundamentals', 'R/d1_1_filler_metals', 'V/gtaw']],
    'R/gmaw_mig_guide':             ['GMAW / MIG Guide', 'week-14', ['V/gmaw', 'V/fcaw', 'R/welding_fundamentals']],
    'R/d1_1_filler_metals':         ['AWS D1.1 Filler Metals', 'week-14', ['R/preheat_interpass', 'V/smaw', 'V/fcaw']],
    'R/preheat_interpass':          ['Preheat & Interpass', 'week-14', ['R/hic_hydrogen_cracking', 'V/weld_microstructure_haz', 'R/d1_1_filler_metals']],
    'R/weld_symbols':               ['Weld Symbols', 'week-14', ['R/welding_fundamentals', 'R/inspection_documentation']],
    'R/esab_welding_metallurgy':    ['Welding Metallurgy', 'week-15', ['V/weld_microstructure_haz', 'V/weld_cracking_types']],
    'R/hic_hydrogen_cracking':      ['Hydrogen Cracking', 'week-15', ['V/weld_cracking_types', 'R/preheat_interpass']],
    'R/failure_analysis':           ['Failure Analysis', 'week-15', ['V/fracture_surface_reading', 'V/sem_fractography']],
    'R/corrosion_protection_guide': ['Corrosion Protection', 'week-16', ['V/corrosion', 'R/pren_stainless_steel']],
    'R/ppe_guide':                  ['PPE Guide', 'skills', ['R/microscope_etchants', 'R/etchant_sds']],
    'R/key_terms_glossary':         ['Key Terms & Vocabulary', 'skills', []],
    'R/microscope_etchants':        ['Microscope & Etchants', 'skills', ['R/etchant_sds', 'R/ppe_guide']],
    'R/etchant_sds':                ['Etchant Safety Data Sheets', 'skills', ['R/microscope_etchants', 'R/ppe_guide']]
  };

  /* ---------- nothing below here needs editing to change links ---------- */

  var FOLDERS = { V: 'Visualizations/', R: 'referencePages/' };
  var me = document.currentScript;
  var root = me.getAttribute('src').replace(/courseNav\.js.*$/, '');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function link(href, text, newTab) {
    var a = el('a', '', text);
    a.href = root + href;
    if (newTab) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function pageLink(key) { return link(FOLDERS[key[0]] + key.slice(2) + '.html', PAGES[key][0]); }
  function slides(p, text) {
    return link('slideDecks/pdf/MECH191_Unit' + p[0] + '_Lecture.pdf#page=' + p[3], text, true);
  }
  function group(label, links) {
    var g = el('div', 'cn-group');
    g.appendChild(el('span', 'cn-label', label));
    var ul = el('ul');
    links.forEach(function (a) { var li = el('li'); li.appendChild(a); ul.appendChild(li); });
    g.appendChild(ul);
    return g;
  }

  var css = el('style');
  css.textContent =
    '.course-nav,.course-nav *{box-sizing:border-box;margin:0;padding:0;letter-spacing:normal;text-transform:none}' +
    '.course-nav{display:block;font-family:"Segoe UI",Tahoma,Geneva,Verdana,sans-serif;font-size:14px;line-height:1.5;text-align:left}' +
    '.course-nav ul{list-style:none;display:flex;flex-wrap:wrap;gap:4px 16px}' +
    '.course-nav li{display:block}' +
    '.course-nav a{text-decoration:underline;text-underline-offset:3px}' +
    '.course-nav .cn-label{font-weight:700}' +
    /* line at the top of a page: takes its colours from the page it is on */
    '.cn-line{width:100%;flex:none;padding:8px 20px;display:flex;flex-wrap:wrap;gap:4px 24px;justify-content:center;color:inherit;border-bottom:1px solid rgba(128,144,170,.45)}' +
    '.cn-line a,.cn-line a:visited{color:inherit}' +
    '.cn-line .cn-group{display:flex;flex-wrap:wrap;gap:4px 10px}' +
    /* row on Course Topics */
    '.cn-row{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:12px 16px;margin-bottom:12px;display:grid;gap:6px}' +
    '.cn-row .cn-group{display:grid;grid-template-columns:120px 1fr;gap:2px 12px}' +
    '.cn-row .cn-label{color:#1e3a5f}' +
    '.cn-row a,.cn-row a:visited{color:#0369a1}' +
    '@media (max-width:600px){.cn-line{justify-content:flex-start}.cn-row .cn-group{grid-template-columns:1fr}}' +
    '@media print{.cn-line{display:none}}';
  document.head.appendChild(css);

  /* Course Topics */
  if (document.getElementById('week-1') && document.getElementById('skills')) {
    Object.keys(PARTS).forEach(function (id) {
      var p = PARTS[id], box = document.getElementById(id);
      if (id === 'skills') box = box.querySelector('.week');
      var nav = el('nav', 'course-nav cn-row');
      nav.setAttribute('aria-label', p[0] ? 'Unit ' + p[0] + ' Part ' + p[1] + ' materials' : 'Materials used in every unit');
      if (p[0]) nav.appendChild(group('Slides', [slides(p, p[2])]));
      if (p[4].length) nav.appendChild(group('Visualizations', p[4].map(pageLink)));
      if (p[5].length) nav.appendChild(group('References', p[5].map(pageLink)));
      if (p[0]) nav.appendChild(group('Handouts', [link('printOuts/index.html#unit-' + p[0], 'Unit ' + p[0] + ' handouts')]));
      box.insertBefore(nav, box.querySelector('.topics'));
    });
    /* keep the part heading clear of the sticky search bar when a link jumps to it */
    var bar = document.querySelector('.toolbar');
    var clear = function () {
      if (bar) document.documentElement.style.scrollPaddingTop = (bar.offsetHeight + 12) + 'px';
    };
    clear();
    window.addEventListener('resize', clear);
    return;
  }

  /* Visualizations & References list */
  var list = document.getElementById('resourceList');
  if (list) {
    var jump = document.getElementById('resourceJump');
    Object.keys(UNITS).forEach(function (u) {
      var id = u === '0' ? 'all-units' : 'unit-' + u;
      var li = el('li'), a = el('a', '', u === '0' ? 'All Units' : 'Unit ' + u);
      a.href = '#' + id; li.appendChild(a); jump.appendChild(li);
      var sec = el('section'), h = el('h2', '', u === '0' ? UNITS[u] : 'Unit ' + u + ': ' + UNITS[u]);
      h.id = id; sec.setAttribute('aria-labelledby', id); sec.appendChild(h);
      Object.keys(PARTS).forEach(function (k) {
        var p = PARTS[k];
        if (String(p[0]) !== u) return;
        if (p[0]) sec.appendChild(el('h3', '', 'Part ' + p[1] + ': ' + p[2]));
        var ul = el('ul', 'res');
        p[4].concat(p[5]).forEach(function (key) {
          var item = el('li'), l = pageLink(key), v = key[0] === 'V';
          l.appendChild(document.createTextNode(' '));
          l.appendChild(el('span', v ? 'kind kind-v' : 'kind kind-r', v ? 'Interactive' : 'Reference'));
          item.appendChild(l); ul.appendChild(item);
        });
        sec.appendChild(ul);
      });
      list.appendChild(sec);
    });
    return;
  }

  /* Visualization or reference page */
  var bits = decodeURIComponent(location.pathname).split('/');
  var key = (bits[bits.length - 2] === 'referencePages' ? 'R/' : 'V/') + bits[bits.length - 1].replace(/\.html$/, '');
  var page = PAGES[key];
  if (!page) return;
  var part = PARTS[page[1]];
  var line = el('nav', 'course-nav cn-line');
  line.setAttribute('aria-label', 'Where this fits');
  var here = [link('courseTopics.html#' + page[1], 'Topics')];
  if (part[0]) here.push(slides(part, 'Slides'));
  line.appendChild(group(part[0] ? 'Unit ' + part[0] + ', Part ' + part[1] + ': ' + part[2] : part[2], here));
  if (page[2].length) line.appendChild(group('Related', page[2].map(pageLink)));
  /* the periodic table lays its body out side by side; stack it so the line sits on top */
  var bs = getComputedStyle(document.body);
  if (bs.display === 'flex' && bs.flexDirection === 'row') {
    document.body.style.flexDirection = 'column';
    document.body.style.alignItems = 'center';
    document.body.style.justifyContent = 'flex-start';
    document.body.style.gap = '10px';
  }
  me.parentNode.insertBefore(line, me);
})();
