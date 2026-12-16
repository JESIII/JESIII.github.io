/* assets/js/linkedin.js
   Simple LinkedIn JSON renderer for a static site.
   Notes: LinkedIn requires OAuth for live API access. This file provides a local import/paste mechanism.
*/

(function(){
  const renderTarget = document.getElementById('linkedin-render');
  const renderTargets = Array.from(document.querySelectorAll('[data-li-sections]'));
//   const refreshBtn = document.getElementById('linkedin-refresh');
//   const status = document.getElementById('linkedin-status');

  if(!renderTarget && renderTargets.length === 0) return;

  function showMessage(html){
    const targets = renderTargets.length ? renderTargets : [renderTarget];
    targets.forEach(t => { if(t) t.innerHTML = html; });
  }

  function tryParseJSON(input){
    try{ return JSON.parse(input); }catch(e){ return null; }
  }

  async function fetchAndRender(){
    // status.textContent = 'Loading...';
    try{
      const res = await fetch('/assets/data/linkedin.json', {cache: 'no-store'});
    //   if(!res.ok) throw new Error('Fetch failed: '+res.status);
      const text = await res.text();
      const data = tryParseJSON(text);
      if(!data){
        showMessage(`<div class="text-monospace" style="color:#f88">Invalid JSON in assets/data/linkedin.json.</div>`);
        // status.textContent = 'Invalid JSON';
        return;
      }

    // LinkedIn exports vary. Try common keys.
    const sections = [];

    // About / summary
    const about = data.about || data.summary || '';
    // Experience/Positions
    const positions = data.experience || data.positions || data.positionsView || data.elements || null;
    // Skills
    const skills = data.skills || data.skillList || null;
    // Languages
    const languages = data.languages || data.languageList || null;
    // Education
    const education = data.education || data.educations || data.schools || null;
    // Certifications/Licenses
    const certs = data.certifications || data.licenses || data.licensesAndCertifications || null;
    // Projects
    const projects = data.projects || data.project || data.projectViews || null;

    if(about){
      sections.push({key:'about', title:'', items:[{value: about}], isAbout: true});
    }

    if(positions){
      const items = Array.isArray(positions) ? positions : (positions.values || []);
      sections.push({key:'experience', title:'Experience', items: items.map(normalizePosition)});
    }

    if(skills){
      const cats = Array.isArray(skills) ? skills : (skills.values || []);
      sections.push({key:'skills', title:'Skills', items: cats.map(normalizeSkills), isSkills: true});
    }

    if(languages){
      const items = Array.isArray(languages) ? languages : (languages.values || []);
      sections.push({key:'languages', title:'Languages', items: items.map(normalizeLanguage)});
    }

    if(education){
      const items = Array.isArray(education) ? education : (education.values || []);
      sections.push({key:'education', title:'Education', items: items.map(normalizeEducation)});
    }

    if(certs){
      const items = Array.isArray(certs) ? certs : (certs.values || []);
      sections.push({key:'certifications', title:'Licenses & Certifications', items: items.map(normalizeCertification)});
    }

    if(projects){
      const items = Array.isArray(projects) ? projects : (projects.values || []);
      sections.push({key:'projects', title:'Projects', items: items.map(normalizeProject)});
    }

      if(sections.length === 0){
        showMessage(`<div class="text-monospace" style="color:rgb(160,160,160);">No recognizable LinkedIn sections found in assets/data/linkedin.json.</div>`);
        // status.textContent = 'No data';
        return;
      }

      // Split sections across cards when the page provides target containers
      // (e.g. data-li-sections="experience"); otherwise render everything into
      // the single legacy #linkedin-render element.
      if(renderTargets.length){
        const assignedKeys = new Set();
        renderTargets.forEach(target => {
          const keys = (target.getAttribute('data-li-sections') || '')
            .split(',')
            .map(k => k.trim())
            .filter(Boolean);
          keys.forEach(k => assignedKeys.add(k));
          const matching = keys
            .map(k => sections.find(s => s.key === k))
            .filter(Boolean);
          target.innerHTML = matching.map(renderSection).join('\n');
        });
        const leftovers = sections.filter(s => !assignedKeys.has(s.key));
        if(leftovers.length){
          const fallback = renderTarget || renderTargets[0];
          fallback.insertAdjacentHTML('beforeend', leftovers.map(renderSection).join('\n'));
        }
      } else {
        renderTarget.innerHTML = sections.map(renderSection).join('\n');
      }
    //   status.textContent = 'Loaded';
    }catch(err){
      console.error(err);
      showMessage(`<div class="text-monospace" style="color:#f88">Failed to fetch assets/data/linkedin.json.</div>`);
    //   status.textContent = 'Failed';
    }
  }

  function normalizePosition(p){
    // Accept different shapes
    const title = p.title || p.role || p.position || p.organization || p.companyName || (p.company && p.company.name) || '';
    const company = p.company || p.companyName || p.employer || (p.organization && p.organization.name) || '';
    const start = (p.startDate && (p.startDate.year || p.startDate)) || p.from || '';
    const end = (p.endDate && (p.endDate.year || p.endDate)) || p.to || p.end || '';
    const desc = p.description || p.summary || p.note || '';
    const highlights = Array.isArray(p.highlights) ? p.highlights : [];
    const meta = [company, start && `from ${start}`, end && `to ${end}`].filter(Boolean).join(' · ');
    return {title: title, meta: meta, desc: desc, highlights: highlights};
  }

  function normalizeEducation(e){
    const school = e.schoolName || e.institution || e.institutionName || e.school || '';
    const degree = e.degree || e.degreeName || e.degreeName || '';
    const field = e.fieldOfStudy || e.field || '';
    const meta = [degree, field].filter(Boolean).join(' · ');
    const desc = e.description || '';
    return {title: school, meta: meta, desc: desc};
  }

  function normalizeCertification(c){
    const name = c.name || c.certificateName || c.title || '';
    const issuer = c.issuer || c.issuingOrganization || '';
    const issuedDate = c.issuedDate || c.issueDate || c.startDate || '';
    const credentialId = c.credentialId || c.credentialID || '';
    const meta = [issuer, issuedDate].filter(Boolean).join(' · ');
    const desc = credentialId ? `Credential ID: ${credentialId}` : (c.description || '');
    return {title: name, meta: meta, desc: desc};
  }

  function normalizeProject(p){
    const name = p.name || p.title || '';
    const desc = p.description || p.summary || '';
    const meta = p.url || p.link || '';
    return {title: name, meta: meta, desc: desc};
  }

  function normalizeSkills(s){
    return {category: s.category || 'Skills', items: Array.isArray(s.items) ? s.items : []};
  }

  function normalizeLanguage(l){
    return {title: l.language || l.name || '', meta: l.proficiency || l.level || ''};
  }

  function renderSection(s){
    // About: render summary text as paragraphs
    if(s.isAbout){
      const paras = s.items[0].value.split(/\n\s*\n/).map(p => `<p class="li-about-para">${escapeHtml(p)}</p>`).join('\n');
      return `<div class="li-section li-about"><div class="li-about-text">${paras}</div></div>`;
    }

    // Skills: render categories with item chips
    if(s.isSkills){
      const cats = s.items.map(cat => {
        const label = escapeHtml(cat.category || 'Skills');
        const chips = (cat.items || []).map(it => `<span class="li-chip">${escapeHtml(it)}</span>`).join('');
        return `<div class="li-skill-cat"><div class="li-skill-cat-title">${label}</div><div class="li-chip-list">${chips}</div></div>`;
      }).join('');
      return `<div class="li-section li-skills"><h4 class="text-monospace">${escapeHtml(s.title)}</h4><div class="li-skill-grid">${cats}</div></div>`;
    }

    // Everything else: title + rows
    const rows = s.items.map(it=>{
      const desc = it.desc ? `<p>${escapeHtml(it.desc)}</p>` : '';
      const bullets = Array.isArray(it.highlights) && it.highlights.length
        ? `<ul class="li-highlights">${it.highlights.map(h => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`
        : '';
      return `<div class="li-item card bg-dark text-light border-1 mb-2"><div class="card-body text-monospace"><h5>${escapeHtml(it.title || it.role || it.name || '')}</h5><div class="muted">${escapeHtml(it.meta || '')}</div>${desc}${bullets}</div></div>`;
    }).join('');
    return `<div class="li-section"><h4 class="text-monospace">${escapeHtml(s.title)}</h4>${rows}</div>`;
  }

  function escapeHtml(str){
    if(!str) return '';
    return String(str).replace(/[&<>\"]+/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];
    });
  }

  // event wiring
//   refreshBtn && refreshBtn.addEventListener('click', fetchAndRender);
  // auto-load once
  fetchAndRender();

})();
