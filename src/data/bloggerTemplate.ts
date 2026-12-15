/**
 * Complete, Valid, Production-Ready Blogger XML Theme (Simonmurd AI CMS)
 * Theme Name: SIMONMURD FUTURISTIC MINIMALIST (SEO & Mobile Optimized v3.5)
 * Author: Simon Murdani Yusuf / SMKN 1 Singkawang (simonmurd.com)
 * Homepage Standard: 8 Postingan per Halaman (Grid 2x4 Responsif — Setelan Blogger: Number of posts on main page = 8)
 * Optimized for: Core Web Vitals, Mobile-First Indexing, Schema.org JSON-LD, Fast Load
 */
import { getBloggerCoverSpecsJson } from './tkjCoverCombinations';

export const BLOGGER_FULL_XML = `<?xml version="1.0" encoding="UTF-8" ?>
<!DOCTYPE html>
<html expr:dir='data:blog.languageDirection' lang='id' xmlns='http://www.w3.org/1999/xhtml' xmlns:b='http://www.google.com/2005/gml/b' xmlns:data='http://www.google.com/2005/gml/data' xmlns:expr='http://www.google.com/2005/gml/expr'>
<head>
  <meta charset='utf-8'/>
  <meta content='width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes' name='viewport'/>
  <meta content='IE=edge' http-equiv='X-UA-Compatible'/>
  
  <!-- ========================================================
       SEO TITLE TAG (DYNAMIC & BRANDED)
       ======================================================== -->
  <b:if cond='data:blog.pageType == &quot;index&quot;'>
    <title><data:blog.pageTitle/> | Edukasi TJKT, Jaringan &amp; Pemrograman</title>
  <b:else/>
    <b:if cond='data:blog.pageType == &quot;error_page&quot;'>
      <title>404: Halaman Tidak Ditemukan - <data:blog.title/></title>
    <b:else/>
      <title><data:blog.pageName/> - <data:blog.title/></title>
    </b:if>
  </b:if>

  <!-- ========================================================
       SEARCH ENGINE OPTIMIZATION (SEO META TAGS)
       ======================================================== -->
  <b:if cond='data:blog.metaDescription'>
    <meta expr:content='data:blog.metaDescription' name='description'/>
  <b:else/>
    <b:if cond='data:blog.pageType == &quot;item&quot;'>
      <meta expr:content='data:blog.pageName + &quot; — Materi Kurikulum Merdeka TJKT &amp; Koding SMK lengkap dengan diagram visual dan latihan soal di SIMONMURD.COM.&quot;' name='description'/>
    <b:else/>
      <meta expr:content='data:blog.pageTitle + &quot; - Portal Edukasi Kurikulum Merdeka TJKT, Pemrograman Web, Cisco, dan Presensi Siswa SMK bersama Simon Murdani Yusuf.&quot;' name='description'/>
    </b:if>
  </b:if>
  <meta content='Simon Murdani Yusuf' name='author'/>
  <meta content='index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' name='robots'/>
  <link expr:href='data:blog.canonicalUrl' rel='canonical'/>

  <!-- ========================================================
       OPEN GRAPH & TWITTER CARDS
       ======================================================== -->
  <meta content='id_ID' property='og:locale'/>
  <meta expr:content='data:blog.title' property='og:site_name'/>
  <meta expr:content='data:blog.pageTitle' property='og:title'/>
  <b:if cond='data:blog.metaDescription'>
    <meta expr:content='data:blog.metaDescription' property='og:description'/>
  <b:else/>
    <b:if cond='data:blog.pageType == &quot;item&quot;'>
      <meta expr:content='data:blog.pageName + &quot; — Materi Kurikulum Merdeka TJKT &amp; Koding SMK lengkap dengan diagram visual dan latihan soal di SIMONMURD.COM.&quot;' property='og:description'/>
    <b:else/>
      <meta expr:content='data:blog.pageTitle + &quot; - Portal Edukasi Kurikulum Merdeka TJKT, Pemrograman Web, Cisco, dan Presensi Siswa SMK.&quot;' property='og:description'/>
    </b:if>
  </b:if>
  <b:if cond='data:blog.pageType == &quot;item&quot;'>
    <meta content='article' property='og:type'/>
  <b:else/>
    <meta content='website' property='og:type'/>
  </b:if>
  <meta expr:content='data:blog.canonicalUrl' property='og:url'/>
  <b:if cond='data:blog.postImageUrl'>
    <meta expr:content='data:blog.postImageUrl' property='og:image'/>
    <meta expr:content='data:blog.postImageUrl' name='twitter:image'/>
    <meta content='summary_large_image' name='twitter:card'/>
  <b:else/>
    <meta content='https://www.simonmurd.com/favicon.ico' property='og:image'/>
    <meta content='https://www.simonmurd.com/favicon.ico' name='twitter:image'/>
    <meta content='summary' name='twitter:card'/>
  </b:if>
  <meta expr:content='data:blog.pageTitle' name='twitter:title'/>
  <b:if cond='data:blog.metaDescription'>
    <meta expr:content='data:blog.metaDescription' name='twitter:description'/>
  <b:else/>
    <b:if cond='data:blog.pageType == &quot;item&quot;'>
      <meta expr:content='data:blog.pageName + &quot; — Materi Kurikulum Merdeka TJKT &amp; Koding SMK di SIMONMURD.COM.&quot;' name='twitter:description'/>
    <b:else/>
      <meta expr:content='data:blog.pageTitle' name='twitter:description'/>
    </b:if>
  </b:if>
  <meta content='#070b14' name='theme-color'/>
  <meta content='' name='sm-auto-svg-api'/>
  <link href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpolygon fill='%23070b14' stroke='%2338bdf8' stroke-width='2' points='9,2.5 34.5,2.5 37.5,5.5 37.5,31 31,37.5 5.5,37.5 2.5,34.5 2.5,9'/%3E%3Cpath fill='none' stroke='%2322d3ee' stroke-width='3' stroke-linecap='square' d='M27 11.5 H15.5 L12 15 V17.8 L15 20 H25 L28 22.2 V25.5 L24.5 29 H13'/%3E%3Ccircle cx='27' cy='11.5' r='2.2' fill='%2322d3ee'/%3E%3Ccircle cx='13' cy='29' r='2.2' fill='%2338bdf8'/%3E%3C/svg%3E" rel='icon' type='image/svg+xml'/>

  <!-- ========================================================
       DNS PREFETCH & PRECONNECT (SPEED OPTIMIZATION)
       ======================================================== -->
  <link href='//fonts.googleapis.com' rel='dns-prefetch'/>
  <link href='//fonts.gstatic.com' rel='dns-prefetch'/>
  <link href='//blogger.googleusercontent.com' rel='dns-prefetch'/>
  <link href='https://fonts.googleapis.com' rel='preconnect'/>
  <link crossorigin='anonymous' href='https://fonts.gstatic.com' rel='preconnect'/>
  <link href='https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&amp;family=Outfit:wght@500;600;700;800&amp;family=Plus+Jakarta+Sans:wght@400;500;600;700;800&amp;display=swap' rel='stylesheet'/>

  <b:include data='blog' name='all-head-content'/>

  <!-- ========================================================
       SCHEMA.ORG STRUCTURED DATA (JSON-LD)
       ======================================================== -->
  <script type='application/ld+json'>
  {
    &quot;@context&quot;: &quot;https://schema.org&quot;,
    &quot;@graph&quot;: [
      {
        &quot;@type&quot;: &quot;WebSite&quot;,
        &quot;@id&quot;: &quot;https://www.simonmurd.com/#website&quot;,
        &quot;url&quot;: &quot;https://www.simonmurd.com/&quot;,
        &quot;name&quot;: &quot;SIMONMURD.COM&quot;,
        &quot;description&quot;: &quot;Portal Pembelajaran TJKT, Kurikulum Merdeka &amp; Pemrograman SMK&quot;,
        &quot;publisher&quot;: {
          &quot;@id&quot;: &quot;https://www.simonmurd.com/#author&quot;
        },
        &quot;potentialAction&quot;: {
          &quot;@type&quot;: &quot;SearchAction&quot;,
          &quot;target&quot;: &quot;https://www.simonmurd.com/search?q={search_term_string}&quot;,
          &quot;query-input&quot;: &quot;required name=search_term_string&quot;
        }
      },
      {
        &quot;@type&quot;: &quot;Person&quot;,
        &quot;@id&quot;: &quot;https://www.simonmurd.com/#author&quot;,
        &quot;name&quot;: &quot;Simon Murdani Yusuf&quot;,
        &quot;jobTitle&quot;: &quot;Guru TJKT &amp; Pemrograman&quot;,
        &quot;worksFor&quot;: {
          &quot;@type&quot;: &quot;EducationalOrganization&quot;,
          &quot;name&quot;: &quot;SMKN 1 Singkawang&quot;
        },
        &quot;url&quot;: &quot;https://www.simonmurd.com&quot;
      }
    ]
  }
  </script>
  <b:if cond='data:blog.pageType == &quot;item&quot;'>
  <script type='application/ld+json'>
  {
    &quot;@context&quot;: &quot;https://schema.org&quot;,
    &quot;@graph&quot;: [
      {
        &quot;@type&quot;: &quot;BreadcrumbList&quot;,
        &quot;itemListElement&quot;: [
          {
            &quot;@type&quot;: &quot;ListItem&quot;,
            &quot;position&quot;: 1,
            &quot;name&quot;: &quot;Beranda&quot;,
            &quot;item&quot;: &quot;https://www.simonmurd.com/&quot;
          },
          {
            &quot;@type&quot;: &quot;ListItem&quot;,
            &quot;position&quot;: 2,
            &quot;name&quot;: &quot;<data:blog.pageName/>&quot;,
            &quot;item&quot;: &quot;<data:blog.canonicalUrl/>&quot;
          }
        ]
      },
      {
        &quot;@type&quot;: [&quot;BlogPosting&quot;, &quot;LearningResource&quot;],
        &quot;mainEntityOfPage&quot;: &quot;<data:blog.canonicalUrl/>&quot;,
        &quot;url&quot;: &quot;<data:blog.canonicalUrl/>&quot;,
        &quot;headline&quot;: &quot;<data:blog.pageName/>&quot;,
        &quot;inLanguage&quot;: &quot;id-ID&quot;,
        &quot;author&quot;: {
          &quot;@id&quot;: &quot;https://www.simonmurd.com/#author&quot;
        },
        &quot;publisher&quot;: {
          &quot;@id&quot;: &quot;https://www.simonmurd.com/#author&quot;
        },
        &quot;isPartOf&quot;: {
          &quot;@id&quot;: &quot;https://www.simonmurd.com/#website&quot;
        }
      }
    ]
  }
  </script>
  </b:if>

  <b:skin><![CDATA[
/* ==========================================================================
   SIMONMURD FUTURISTIC ARCHITECTURAL THEME v3.5 (ULTRA FAST & RESPONSIVE)
   ========================================================================== */
:root,
:root[data-theme='light'] {
  --bg-main: #f8fafc;
  --bg-card: rgba(255, 255, 255, 0.92);
  --bg-card-solid: #ffffff;
  --bg-card-alt: #f1f5f9;
  --accent-blue: #2563eb;
  --accent-blue-hover: #0284c7;
  --accent-cyan: #06b6d4;
  --text-main: #0f172a;
  --text-prose: #334155;
  --text-muted: #64748b;
  --text-subtle: #94a3b8;
  --cov-bg-grad: linear-gradient(135deg, #f1f5f9 0%, #eff6ff 52%, #e0f2fe 100%);
  --cov-card: #ffffff;
  --cov-text: #0f172a;
  --cov-muted: #475569;
  --cov-grid: rgba(37, 99, 235, 0.22);
  --cov-blue: #2563eb;
  --cov-cyan: #0284c7;
  --cov-emerald: #059669;
  --cov-amber: #d97706;
  --cov-rose: #e11d48;
  --cov-violet: #7c3aed;
  --cov-teal: #0d9488;
  --border-color: rgba(226, 232, 240, 0.92);
  --border-focus: #3b82f6;
  --grid-line: rgba(37, 99, 235, 0.04);
  --aura-glow: rgba(37, 99, 235, 0.1);
  --header-bg: rgba(255, 255, 255, 0.85);
  --shadow-sm: 0 1px 3px rgba(15, 23, 42, 0.05);
  --shadow-md: 0 14px 32px -8px rgba(15, 23, 42, 0.09);
  --shadow-glow: 0 4px 18px rgba(37, 99, 235, 0.22);
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-full: 9999px;
  --header-height: 66px;
}

/* Network Ops Dark-First Obsidian Default */
:root:not([data-theme='light']),
:root[data-theme='dark'] {
  --bg-main: #070b14;
  --bg-card: rgba(15, 23, 42, 0.84);
  --bg-card-solid: #0f172a;
  --bg-card-alt: #0b1120;
  --accent-blue: #38bdf8;
  --accent-blue-hover: #0ea5e9;
  --accent-cyan: #22d3ee;
  --text-main: #f8fafc;
  --text-prose: #cbd5e1;
  --text-muted: #94a3b8;
  --text-subtle: #64748b;
  --cov-bg-grad: linear-gradient(135deg, #0b1326 0%, #0f1a33 52%, #0a1020 100%);
  --cov-card: #070b14;
  --cov-text: #f8fafc;
  --cov-muted: #94a3b8;
  --cov-grid: rgba(148, 163, 184, 0.24);
  --cov-blue: #38bdf8;
  --cov-cyan: #22d3ee;
  --cov-emerald: #34d399;
  --cov-amber: #fbbf24;
  --cov-rose: #fb7185;
  --cov-violet: #a78bfa;
  --cov-teal: #2dd4bf;
  --border-color: rgba(30, 41, 59, 0.95);
  --border-focus: #38bdf8;
  --grid-line: rgba(148, 163, 184, 0.045);
  --aura-glow: rgba(14, 165, 233, 0.16);
  --header-bg: rgba(7, 11, 20, 0.86);
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.45);
  --shadow-md: 0 18px 38px -8px rgba(0, 0, 0, 0.62);
}

*, *::before, *::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  -webkit-text-size-adjust: 100%;
  max-width: 100%;
}

body {
  background-color: var(--bg-main);
  background-image:
    radial-gradient(ellipse 80% 42% at 50% -6%, var(--aura-glow), transparent),
    linear-gradient(to right, var(--grid-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px);
  background-size: 100% 100%, 44px 44px, 44px 44px;
  background-attachment: fixed;
  color: var(--text-main);
  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  font-size: 15px;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
  max-width: 100%;
  overflow-x: clip;
  padding-bottom: 72px;
  transition: background-color 0.25s ease, color 0.25s ease;
}

/* Reading Progress Optical Hairline */
#reading-progress {
  position: fixed;
  top: 0;
  left: 0;
  height: 2.5px;
  background: linear-gradient(90deg, #2563eb, #38bdf8, #06b6d4);
  z-index: 9999;
  width: 0%;
  transition: width 0.1s ease;
}

a {
  color: var(--accent-blue);
  text-decoration: none;
  transition: color 0.18s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.18s ease, transform 0.18s ease;
}
a:hover {
  color: var(--accent-cyan);
}

img {
  max-width: 100%;
  height: auto;
  display: block;
}

/* ==========================================================================
   HEADER & GLASSMORPHIC NAVBAR
   ========================================================================== */
#header-wrapper {
  background: var(--header-bg);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: 0;
  z-index: 100;
  height: var(--header-height);
  display: flex;
  align-items: center;
}

.header-container {
  max-width: 1240px;
  width: 100%;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.brand-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
}

.brand-badge {
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  filter: drop-shadow(0 0 10px rgba(56, 189, 248, 0.35));
}

.brand-badge svg {
  width: 100%;
  height: 100%;
  display: block;
}

.brand-title {
  font-family: 'Outfit', 'Plus Jakarta Sans', sans-serif;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.03em;
  background: linear-gradient(135deg, #2563eb, #0ea5e9, #06b6d4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  display: block;
  line-height: 1.1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Desktop Navigation */
#navigated {
  display: flex;
  align-items: center;
  gap: 14px;
}

#navigated ul {
  display: flex;
  align-items: center;
  gap: 18px;
  list-style: none;
}

#navigated li a {
  color: var(--text-muted);
  font-weight: 600;
  font-size: 13.5px;
  padding: 6px 2px;
  position: relative;
  white-space: nowrap;
}

#navigated li a::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  border-radius: 99px;
  background: linear-gradient(90deg, #2563eb, #06b6d4);
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

#navigated li a:hover,
#navigated li a.nav-active {
  color: var(--text-main);
}

#navigated li a:hover::after,
#navigated li a.nav-active::after {
  transform: scaleX(1);
}

#navigated li a.nav-active {
  color: var(--accent-blue);
}

.btn-cmd-search {
  height: 34px;
  padding: 0 11px;
  border-radius: 9px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  color: var(--text-muted);
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
  flex-shrink: 0;
}

.btn-cmd-search:hover {
  border-color: var(--accent-blue);
  color: var(--text-main);
  transform: translateY(-1px);
}

.btn-cmd-kbd {
  font-family: 'Fira Code', monospace;
  font-size: 10px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: 5px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-solid);
  color: var(--text-subtle);
}

.btn-theme-toggle {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  color: var(--text-main);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 14px;
  transition: border-color 0.2s ease, transform 0.2s ease;
  flex-shrink: 0;
}

.btn-theme-toggle:hover {
  border-color: var(--accent-blue);
  transform: translateY(-1px);
}

.btn-theme-toggle svg {
  width: 16px;
  height: 16px;
}

.theme-icon-sun {
  display: none;
  color: #fbbf24;
}

.theme-icon-moon {
  display: block;
  color: var(--accent-blue);
}

:root[data-theme='light'] .theme-icon-sun {
  display: block;
  color: #d97706;
}

:root[data-theme='light'] .theme-icon-moon {
  display: none;
}

.btn-portal-login {
  background: linear-gradient(135deg, var(--accent-blue), var(--accent-blue-hover)) !important;
  color: #ffffff !important;
  font-weight: 700 !important;
  padding: 9px 18px !important;
  border-radius: 10px !important;
  box-shadow: var(--shadow-glow);
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition: transform 0.2s ease, box-shadow 0.2s ease !important;
}

.btn-portal-login:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(37, 99, 235, 0.35) !important;
}

/* Single Unified 3-Tab Portal Siswa Widget (Sidebar Only) */
@keyframes portalPulseRing {
  0% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.55); border-color: var(--accent-blue); }
  70% { box-shadow: 0 0 0 10px rgba(56, 189, 248, 0); border-color: var(--accent-blue); }
  100% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0); }
}

#portal-siswa-card.portal-focus-pulse {
  animation: portalPulseRing 1.3s ease-out;
  border-color: var(--accent-blue);
}

.portal-tab-widget {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.portal-tab-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
}

.portal-tab-heading {
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--accent-blue);
}

.portal-tab-sub {
  font-size: 10.5px;
  font-weight: 600;
  color: var(--text-muted);
}

.portal-tab-buttons {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 4px;
  border-radius: 11px;
  background: var(--bg-card-alt);
  border: 1px solid var(--border-color);
}

.portal-tab-btn {
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  padding: 7px 6px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.portal-tab-btn:hover {
  color: var(--text-main);
}

.portal-tab-btn.active {
  background: var(--accent-blue);
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.28);
}

.portal-tab-panel {
  display: none;
  padding: 12px;
  border-radius: 12px;
  background: var(--bg-card-alt);
  border: 1px solid var(--border-color);
}

.portal-tab-panel.active {
  display: block;
}

.portal-tab-panel-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}

.portal-tab-panel-title {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--text-main);
}

.portal-tab-badge {
  font-size: 9.5px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 6px;
  background: rgba(37, 99, 235, 0.12);
  color: var(--accent-blue);
}

.portal-tab-desc {
  font-size: 11.5px;
  color: var(--text-muted);
  line-height: 1.5;
  margin-bottom: 10px;
}

/* Mobile Header Actions */
.mobile-header-actions {
  display: none;
  align-items: center;
  gap: 8px;
}

.mobile-portal-btn {
  background: linear-gradient(135deg, var(--accent-blue), var(--accent-blue-hover));
  color: #ffffff;
  border: none;
  border-radius: var(--radius-sm);
  padding: 8px 12px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
}

/* Mobile Hamburger Toggle */
.mobile-nav-toggle {
  display: flex;
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  width: 42px;
  height: 42px;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--text-main);
}

/* ==========================================================================
   LAYOUT STRUCTURE
   ========================================================================== */
#wrapper {
  max-width: 1240px;
  width: 100%;
  margin: 26px auto;
  padding: 0 20px;
  overflow-x: clip;
}

#content-wrapper {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 330px;
  gap: 28px;
  align-items: start;
  min-width: 0;
}

#main-wrapper,
.posts-feed-grid,
.post-body {
  min-width: 0;
  max-width: 100%;
}

/* Full-Width Focus Reading Mode (Article & Static Pages) */
#content-wrapper.single-focus-mode {
  grid-template-columns: minmax(0, 1fr);
}

#content-wrapper.single-focus-mode #sidebar-wrapper {
  position: static;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  align-items: start;
}

#content-wrapper.single-focus-mode #sidebar-wrapper .sidebar-card {
  margin-bottom: 0;
}

/* ==========================================================================
   MAIN CONTENT & 8-POST BENTO MODULE FEED (2-COL x 4-ROW RESPONSIVE GRID)
   ========================================================================== */
.posts-feed-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

#content-wrapper.single-focus-mode .posts-feed-grid {
  grid-template-columns: minmax(0, 1fr);
}

.post {
  background: var(--bg-card);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 24px 24px 20px;
  margin-bottom: 0;
  box-shadow: var(--shadow-sm);
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease, border-color 0.2s ease;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.post:has(.gs-deck),
.post.post-featured-wide,
.post.post-balance-wide {
  grid-column: 1 / -1;
}

#content-wrapper.single-focus-mode .post {
  grid-column: 1 / -1;
  padding: 32px 34px;
}

.post-cover-visual {
  position: relative;
  width: 100%;
  height: 112px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--cov-bg-grad);
  overflow: hidden;
  margin-bottom: 16px;
  transition: background 0.25s ease, border-color 0.25s ease;
}

.post-cover-visual.is-article-hero {
  height: 176px;
  margin-top: 6px;
  margin-bottom: 22px;
}

.post-cover-visual.is-article-hero.has-ai-svg {
  height: auto;
  min-height: 176px;
  max-height: 360px;
  padding: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.post-cover-visual > svg {
  width: 100%;
  height: 100%;
  display: block;
}

.post-cover-visual.is-article-hero.has-ai-svg > svg {
  height: auto;
  max-height: 334px;
}

.sm-ai-diagram {
  position: relative;
  margin: 22px 0;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid var(--border-color);
  background: var(--cov-bg-grad);
  overflow: hidden;
  transition: background 0.25s ease, border-color 0.25s ease;
}

.sm-ai-diagram.is-zoomable,
.post-cover-visual.has-ai-svg {
  cursor: zoom-in;
}

.sm-ai-diagram.is-zoomable:hover,
.post-cover-visual.has-ai-svg:hover {
  border-color: var(--accent-blue);
}

.sm-svg-zoom-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--header-bg);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: var(--text-main);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.2;
  cursor: pointer;
  opacity: 0.92;
  box-shadow: var(--shadow-sm);
  transition: border-color 0.15s ease, color 0.15s ease, opacity 0.15s ease;
}

.sm-svg-zoom-btn svg {
  width: 12px !important;
  height: 12px !important;
  flex-shrink: 0;
  display: block;
}

.sm-svg-zoom-btn:hover {
  border-color: var(--accent-blue);
  color: var(--accent-blue);
  opacity: 1;
}

.sm-ai-diagram > svg {
  width: 100%;
  height: auto;
  display: block;
}

.sm-ai-caption {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px dashed var(--border-color);
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--text-muted);
  text-align: center;
  font-weight: 500;
}

.sm-kd-box {
  margin: 0 0 22px;
  padding: 16px 18px;
  border-radius: 14px;
  border: 1px solid rgba(56, 189, 248, 0.35);
  border-left: 4px solid var(--accent-blue);
  background: linear-gradient(135deg, rgba(37, 99, 235, 0.10), rgba(6, 182, 212, 0.05));
}

.sm-kd-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: 'Fira Code', monospace;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.45px;
  text-transform: uppercase;
  color: var(--accent-blue);
  margin-bottom: 6px;
}

.sm-kd-box h3,
.sm-kd-box h2 {
  margin: 0 0 8px !important;
  padding: 0 !important;
  border: none !important;
  font-size: 15.5px !important;
}

.sm-kd-box p {
  margin-bottom: 6px !important;
  font-size: 14px;
  text-align: left !important;
}

.sm-kd-box p:last-child {
  margin-bottom: 0 !important;
}

.sm-quiz-deck {
  margin: 16px 0 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.sm-quiz-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 15px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
}

.sm-quiz-score {
  font-family: 'Fira Code', monospace;
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-blue);
}

.sm-quiz-reset {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-solid);
  color: var(--text-main);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}

.sm-quiz-reset:hover {
  border-color: var(--accent-blue);
  color: var(--accent-blue);
}

.sm-quiz-item {
  padding: 16px 18px;
  border-radius: 14px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-solid);
}

.sm-quiz-q {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-main);
  line-height: 1.6;
  margin-bottom: 12px;
}

.sm-quiz-num {
  flex-shrink: 0;
  min-width: 26px;
  height: 26px;
  border-radius: 8px;
  background: var(--bg-card-alt);
  border: 1px solid var(--border-color);
  color: var(--accent-blue);
  font-family: 'Fira Code', monospace;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sm-quiz-opts {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sm-quiz-opt {
  width: 100%;
  text-align: left;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  color: var(--text-prose);
  font-family: inherit;
  font-size: 13.5px;
  line-height: 1.5;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
}

.sm-quiz-opt:hover {
  border-color: var(--accent-blue);
  color: var(--text-main);
}

.sm-quiz-opt-key {
  flex-shrink: 0;
  font-family: 'Fira Code', monospace;
  font-size: 11.5px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 6px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-solid);
  color: var(--text-muted);
}

.sm-quiz-opt.is-selected {
  border-color: var(--accent-blue);
  background: rgba(56, 189, 248, 0.14);
  color: var(--text-main);
}

.sm-quiz-opt.is-selected .sm-quiz-opt-key {
  border-color: var(--accent-blue);
  color: var(--accent-blue);
}

.sm-quiz-opt.is-correct {
  border-color: #10b981;
  background: rgba(16, 185, 129, 0.14);
  color: var(--text-main);
}

.sm-quiz-opt.is-correct .sm-quiz-opt-key {
  border-color: #10b981;
  background: #10b981;
  color: #ffffff;
}

.sm-quiz-opt.is-wrong {
  border-color: #f43f5e;
  background: rgba(244, 63, 94, 0.14);
  color: var(--text-main);
}

.sm-quiz-opt.is-wrong .sm-quiz-opt-key {
  border-color: #f43f5e;
  background: #f43f5e;
  color: #ffffff;
}

.sm-quiz-explain {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 12.5px;
  line-height: 1.55;
  background: var(--bg-card-alt);
  border: 1px solid var(--border-color);
  color: var(--text-prose);
  display: none;
}

.sm-quiz-explain.is-visible {
  display: block;
}

.sm-replaced-legacy-hero,
.sm-empty-spacer {
  display: none !important;
}

.post::before {
  content: '';
  position: absolute;
  top: 0;
  left: 24px;
  right: 24px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(56, 189, 248, 0.65), transparent);
  opacity: 0;
  transition: opacity 0.25s ease;
}

.post:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  border-color: rgba(59, 130, 246, 0.35);
}

.post:hover::before {
  opacity: 1;
}

.post-meta-top {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 10px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-muted);
}

.post-category-text {
  color: var(--accent-blue);
  font-weight: 700;
}

.post-title {
  font-family: 'Outfit', 'Plus Jakarta Sans', sans-serif;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  margin-bottom: 12px;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

.post-title a {
  color: var(--text-main);
}
.post-title a:hover {
  color: var(--accent-blue);
}

.post-body {
  color: var(--text-prose);
  font-size: 15.5px;
  line-height: 1.82;
  overflow-wrap: break-word;
}

.post-body p,
.post-body .sm-prose-p {
  text-align: justify;
  text-justify: inter-word;
  margin-bottom: 14px;
  line-height: 1.82;
  color: var(--text-prose);
}

.post-body p:last-child,
.post-body .sm-prose-p:last-child {
  margin-bottom: 0;
}

.post-body .sm-article-subheading,
.post-body h2,
.post-body h3 {
  text-align: left;
  font-family: 'Outfit', 'Plus Jakarta Sans', sans-serif;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--text-main);
  margin: 24px 0 12px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--border-color);
  line-height: 1.35;
}

.post-body h3 {
  font-size: 15.5px;
  margin: 18px 0 10px;
  padding-bottom: 0;
  border-bottom: none;
}

.post-body > ul:not(.act-list),
.post-body > ol:not(.act-list),
.post-body ul:not(.act-list),
.post-body ol:not(.act-list) {
  margin: 0 0 14px 22px;
  padding-left: 4px;
}

.post-body ol ol,
.post-body ul ul {
  margin-top: 6px;
  margin-bottom: 10px;
  margin-left: 20px;
}

.post-body ul:not(.act-list) li,
.post-body ol:not(.act-list) li {
  text-align: justify;
  text-justify: inter-word;
  line-height: 1.78;
  margin-bottom: 6px;
  color: var(--text-prose);
}

.sm-auto-svg {
  display: none !important;
}

.post-body .gs-deck,
.post-body .gs-deck *,
.post-body .act-deck,
.post-body .act-deck *,
.post-body .code-frame,
.post-body .code-frame *,
.post-body table {
  text-align: left;
}

/* Futuristic Obsidian Terminal Code Blocks */
pre, code {
  font-family: 'Fira Code', ui-monospace, SFMono-Regular, monospace;
}

code:not(pre code) {
  background: var(--bg-card-alt);
  color: var(--accent-blue);
  padding: 2px 7px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
}

.code-frame {
  position: relative;
  margin: 20px 0;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid #1e293b;
  background: #070b14;
  box-shadow: 0 14px 30px -10px rgba(0, 0, 0, 0.35);
}

.code-frame-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 14px;
  background: #0b1120;
  border-bottom: 1px solid #1e293b;
  font-family: 'Fira Code', monospace;
  font-size: 11px;
  color: #94a3b8;
}

.code-copy-btn {
  background: #1e293b;
  color: #e2e8f0;
  border: 1px solid #334155;
  border-radius: 6px;
  padding: 3px 10px;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.code-copy-btn:hover {
  background: #2563eb;
  border-color: #3b82f6;
  color: #ffffff;
}

pre {
  background: #070b14;
  color: #e2e8f0;
  padding: 18px 20px;
  overflow-x: auto;
  margin: 0;
  font-size: 13px;
  line-height: 1.65;
}

/* ==========================================================================
   BENTO COMMAND DECK + 3 LEARNING TRACK CARDS (SINGLE PORTAL LAYOUT)
   ========================================================================== */
.bento-stage {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.hero-tech-card {
  background: var(--bg-card);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 26px 26px;
  margin-bottom: 0;
  position: relative;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.noc-corner-tl,
.noc-corner-br {
  position: absolute;
  width: 12px;
  height: 12px;
  pointer-events: none;
}

.noc-corner-tl {
  top: 12px;
  left: 12px;
  border-top: 1.5px solid rgba(56, 189, 248, 0.5);
  border-left: 1.5px solid rgba(56, 189, 248, 0.5);
  border-top-left-radius: 3px;
}

.noc-corner-br {
  bottom: 12px;
  right: 12px;
  border-bottom: 1.5px solid rgba(34, 211, 238, 0.5);
  border-right: 1.5px solid rgba(34, 211, 238, 0.5);
  border-bottom-right-radius: 3px;
}

.hero-tech-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 32px;
  right: 32px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(56, 189, 248, 0.65), transparent);
}

.hero-topology-svg {
  position: absolute;
  top: -28px;
  right: -28px;
  width: 220px;
  height: 220px;
  color: var(--accent-blue);
  opacity: 0.11;
  pointer-events: none;
}

.hero-kicker {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--accent-blue);
  margin-bottom: 8px;
}

.hero-kicker-sub {
  color: var(--text-muted);
  font-weight: 500;
}

.hero-heading {
  position: relative;
  font-family: 'Outfit', 'Plus Jakarta Sans', sans-serif;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--text-main);
  margin-bottom: 10px;
  line-height: 1.22;
  text-wrap: balance;
  max-width: 680px;
}

.hero-heading-accent {
  background: linear-gradient(135deg, #3b82f6, #38bdf8, #22d3ee);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-sub {
  position: relative;
  font-size: 13.5px;
  color: var(--text-muted);
  line-height: 1.65;
  margin-bottom: 18px;
  max-width: 660px;
}

.hero-actions-row {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.hero-quick-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hero-chip {
  font-size: 12px;
  font-weight: 600;
  padding: 7px 13px;
  border-radius: var(--radius-sm);
  background: var(--bg-card-alt);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: transform 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}

.hero-chip:hover {
  border-color: var(--accent-blue);
  color: var(--accent-blue);
  transform: translateY(-2px);
}

.bento-spotlight-tile {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 14px;
  border-radius: 12px;
  border: 1px solid rgba(56, 189, 248, 0.35);
  background: linear-gradient(135deg, rgba(37, 99, 235, 0.14), rgba(6, 182, 212, 0.08));
  transition: border-color 0.18s ease, transform 0.18s ease;
}

.bento-spotlight-tile:hover {
  border-color: var(--accent-blue);
  transform: translateY(-1px);
}

.bento-spotlight-kicker {
  font-family: 'Fira Code', monospace;
  font-size: 9.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  color: var(--accent-blue);
}

.bento-spotlight-title {
  font-size: 12px;
  font-weight: 800;
  color: var(--text-main);
  margin-top: 1px;
}

.hero-portal-arrow {
  color: var(--accent-blue);
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}

/* 3 Grade Learning Track Cards */
.bento-tracks {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.bento-track-card {
  display: block;
  padding: 15px 16px;
  border-radius: 14px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.bento-track-card:hover {
  border-color: var(--accent-blue);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.bento-track-meta {
  font-family: 'Fira Code', monospace;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--accent-blue);
  margin-bottom: 4px;
}

.bento-track-title {
  font-family: 'Outfit', 'Plus Jakarta Sans', sans-serif;
  font-size: 15px;
  font-weight: 800;
  color: var(--text-main);
  line-height: 1.25;
}

.bento-track-desc {
  font-size: 11.5px;
  color: var(--text-muted);
  margin-top: 4px;
  line-height: 1.45;
}

.post-footer {
  margin-top: 22px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.post-labels-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.post-label-tag {
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 500;
}
.post-label-tag:hover {
  color: var(--accent-blue);
}

/* ==========================================================================
   SIDEBAR WIDGETS
   ========================================================================== */
#sidebar-wrapper {
  position: sticky;
  top: calc(var(--header-height) + 20px);
}

.sidebar-card {
  background: var(--bg-card);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 22px;
  margin-bottom: 20px;
  box-shadow: var(--shadow-sm);
}

.sidebar-title {
  font-family: 'Outfit', 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* Profile Card */
.author-profile-box {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 14px;
}

.author-avatar {
  width: 52px;
  height: 52px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  filter: drop-shadow(0 0 12px rgba(56, 189, 248, 0.32));
}

.author-avatar svg {
  width: 100%;
  height: 100%;
  display: block;
}

.author-name {
  font-weight: 800;
  font-size: 16px;
  color: var(--text-main);
  line-height: 1.2;
}

.author-role {
  font-size: 12px;
  color: var(--text-muted);
}

.author-meta-line {
  font-size: 12px;
  color: var(--text-muted);
  padding-bottom: 14px;
  margin-bottom: 14px;
  border-bottom: 1px solid var(--border-color);
}

/* Accordion Navigation for Curriculum & Categories */
.curriculum-accordion-item {
  border-bottom: 1px solid var(--border-color);
}
.curriculum-accordion-item:last-child {
  border-bottom: none;
}

.accordion-header-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 6px;
  background: none;
  border: none;
  cursor: pointer;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text-main);
  text-align: left;
  transition: color 0.15s ease;
}

.accordion-header-btn:hover {
  color: var(--accent-blue);
}

.accordion-icon {
  transition: transform 0.25s ease;
  font-size: 11px;
  color: var(--text-muted);
}

.curriculum-accordion-item.active .accordion-icon {
  transform: rotate(90deg);
  color: var(--accent-blue);
}

.accordion-content-panel {
  display: none;
  padding: 4px 6px 12px 14px;
}

.curriculum-accordion-item.active .accordion-content-panel {
  display: block;
}

.curriculum-sublinks {
  list-style: none;
}

.curriculum-sublinks li {
  padding: 6px 0;
}

.curriculum-sublinks li a {
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.curriculum-sublinks li a:hover {
  color: var(--accent-blue);
  transform: translateX(3px);
}

/* Latin Philosophy Quote Card */
.quote-latin-card {
  font-style: italic;
  font-size: 13px;
  color: var(--text-main);
  line-height: 1.65;
}

/* Pro 3-Column Site Footer */
#site-footer {
  max-width: 1240px;
  margin: 44px auto 0;
  padding: 28px 20px 26px;
  border-top: 1px solid var(--border-color);
  color: var(--text-muted);
}

.footer-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr;
  gap: 24px;
  margin-bottom: 20px;
}

.footer-brand-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.footer-brand-title {
  font-family: 'Outfit', 'Plus Jakarta Sans', sans-serif;
  font-size: 15px;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.02em;
}

.footer-desc {
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--text-muted);
  max-width: 360px;
}

.footer-col-title {
  font-family: 'Outfit', sans-serif;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-main);
  margin-bottom: 10px;
}

.footer-links {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12.5px;
}

.footer-links a,
.footer-links button {
  color: var(--text-muted);
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.footer-links a:hover,
.footer-links button:hover {
  color: var(--accent-blue);
}

.footer-bottom-bar {
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  font-size: 11.5px;
  color: var(--text-subtle);
}

@media (max-width: 768px) {
  .footer-grid {
    grid-template-columns: 1fr;
    gap: 18px;
  }
}

/* ==========================================================================
   ARTICLE PRO UX: BREADCRUMB, AUTO-TOC, ACTION TOOLBAR & AUTHOR CARD
   ========================================================================== */
.sm-breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 12px;
}

.sm-breadcrumb a {
  color: var(--text-muted);
}

.sm-breadcrumb a:hover {
  color: var(--accent-blue);
}

.sm-breadcrumb-cur {
  color: var(--accent-blue);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 360px;
}

.sm-article-toc {
  margin: 0 0 22px;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
}

.sm-toc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.sm-toc-title {
  font-family: 'Outfit', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-main);
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.sm-toc-title svg {
  width: 15px;
  height: 15px;
  color: var(--accent-blue);
}

.sm-toc-count {
  font-family: 'Fira Code', monospace;
  font-size: 10.5px;
  color: var(--text-muted);
}

.sm-toc-list {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  list-style: none;
}

.sm-toc-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-solid);
  color: var(--text-prose);
  font-size: 12px;
  font-weight: 600;
  transition: border-color 0.15s ease, color 0.15s ease, transform 0.15s ease;
}

.sm-toc-link:hover {
  border-color: var(--accent-blue);
  color: var(--accent-blue);
  transform: translateY(-1px);
}

.sm-toc-link.is-highlight {
  border-color: rgba(56, 189, 248, 0.4);
  color: var(--accent-blue);
}

.sm-article-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.sm-tool-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border-radius: 9px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  color: var(--text-main) !important;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none !important;
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.sm-tool-btn:hover {
  border-color: var(--accent-blue);
  color: var(--accent-blue) !important;
  transform: translateY(-1px);
}

.sm-tool-btn.is-wa {
  border-color: rgba(16, 185, 129, 0.35);
  color: #10b981 !important;
}

.sm-tool-btn svg {
  width: 14px;
  height: 14px;
}

.sm-author-card {
  margin-top: 20px;
  padding: 16px 18px;
  border-radius: 14px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.sm-author-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.sm-author-badge {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: linear-gradient(135deg, #2563eb, #06b6d4);
  color: #ffffff;
  font-family: 'Outfit', sans-serif;
  font-weight: 800;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sm-author-info-title {
  font-family: 'Outfit', sans-serif;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text-main);
}

.sm-author-info-sub {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 2px;
}

/* Command Search Modal (Ctrl+K) */
.sm-cmd-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(2, 6, 23, 0.72);
  backdrop-filter: blur(6px);
  display: none;
  align-items: flex-start;
  justify-content: center;
  padding: 72px 16px 16px;
}

.sm-cmd-backdrop.is-open {
  display: flex;
}

.sm-cmd-dialog {
  width: 100%;
  max-width: 580px;
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-solid);
  box-shadow: 0 24px 54px rgba(0, 0, 0, 0.48);
  overflow: hidden;
}

.sm-cmd-form {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-color);
}

.sm-cmd-form svg {
  width: 18px;
  height: 18px;
  color: var(--accent-blue);
  flex-shrink: 0;
}

.sm-cmd-input {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  color: var(--text-main);
  font-family: inherit;
  font-size: 14.5px;
  font-weight: 500;
  outline: none;
}

.sm-cmd-submit {
  padding: 6px 12px;
  border-radius: 8px;
  border: none;
  background: var(--accent-blue);
  color: #ffffff;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.sm-cmd-close {
  padding: 4px 8px;
  border-radius: 7px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  color: var(--text-muted);
  font-family: 'Fira Code', monospace;
  font-size: 10.5px;
  cursor: pointer;
}

.sm-cmd-body {
  padding: 14px 16px 16px;
}

.sm-cmd-label {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
  margin-bottom: 10px;
}

.sm-cmd-shortcuts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.sm-cmd-chip {
  padding: 6px 11px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  color: var(--text-main);
  font-size: 12px;
  font-weight: 600;
}

.sm-cmd-chip:hover {
  border-color: var(--accent-blue);
  color: var(--accent-blue);
}

@keyframes covPulse {
  0%, 100% { opacity: 0.95; }
  50% { opacity: 0.35; }
}

.sm-cov-pulse {
  animation: covPulse 2.4s ease-in-out infinite;
}

/* ==========================================================================
   MOBILE BOTTOM NAVIGATION BAR (APP-LIKE USER EXPERIENCE)
   ========================================================================== */
.mobile-bottom-bar {
  display: none;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--header-bg);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-top: 1px solid var(--border-color);
  height: calc(58px + env(safe-area-inset-bottom, 0px));
  padding: 0 8px env(safe-area-inset-bottom, 0px);
  z-index: 999;
  justify-content: space-around;
  align-items: center;
}

.bottom-bar-link {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 10px;
  font-weight: 600;
  gap: 3px;
  padding: 6px 10px;
  min-width: 58px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  border: none;
  background: none;
}

.bottom-bar-link.active, .bottom-bar-link:hover {
  color: var(--accent-blue);
}

.bottom-bar-link svg {
  width: 20px;
  height: 20px;
}

/* ==========================================================================
   OFFCANVAS MOBILE DRAWER
   ========================================================================== */
.drawer-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(4px);
  z-index: 1001;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s ease;
}

.drawer-backdrop.open {
  opacity: 1;
  pointer-events: auto;
}

.mobile-drawer {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  width: 320px;
  max-width: 86vw;
  background: var(--bg-card-solid);
  z-index: 1002;
  transform: translateX(-100%);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 10px 0 30px rgba(0, 0, 0, 0.28);
  display: flex;
  flex-direction: column;
}

.mobile-drawer.open {
  transform: translateX(0);
}

.drawer-header {
  padding: 16px 18px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.drawer-body {
  padding: 16px 18px calc(24px + env(safe-area-inset-bottom, 0px));
  overflow-y: auto;
  flex: 1;
}

.drawer-search-form {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.drawer-search-input {
  flex: 1;
  min-width: 0;
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  color: var(--text-main);
  font-family: inherit;
  font-size: 13px;
  outline: none;
}

.drawer-search-input:focus {
  border-color: var(--accent-blue);
}

.drawer-search-btn {
  padding: 9px 14px;
  border-radius: 10px;
  border: none;
  background: var(--accent-blue);
  color: #ffffff;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}

/* ==========================================================================
   RESPONSIVE BREAKPOINTS (MOBILE FIRST)
   ========================================================================== */
@media (max-width: 960px) {
  body {
    background-attachment: scroll;
    padding-bottom: calc(74px + env(safe-area-inset-bottom, 0px));
  }
  #content-wrapper,
  #content-wrapper.single-focus-mode #sidebar-wrapper {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  #sidebar-wrapper {
    position: static;
  }
  #navigated {
    display: none; /* hidden on tablet/mobile, accessible via drawer */
  }
  .mobile-header-actions {
    display: flex;
    flex-shrink: 0;
  }
  .mobile-bottom-bar {
    display: flex;
  }
}

@media (max-width: 680px) {
  .posts-feed-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .header-container {
    padding: 0 14px;
    gap: 10px;
  }
  #wrapper {
    margin: 14px auto;
    padding: 0 12px;
  }
  .hero-tech-card {
    padding: 18px 16px;
  }
  .hero-heading {
    font-size: 20px;
    margin-bottom: 8px;
  }
  .hero-sub {
    font-size: 12.5px;
    margin-bottom: 14px;
  }
  .hero-chip {
    font-size: 11.5px;
    padding: 6px 11px;
  }
  .bento-spotlight-tile {
    width: 100%;
  }
  .bento-tracks {
    gap: 8px;
  }
  .bento-track-card {
    padding: 10px 9px;
  }
  .bento-track-title {
    font-size: 12px;
  }
  .bento-track-desc {
    display: none;
  }
  .post,
  #content-wrapper.single-focus-mode .post {
    padding: 18px 16px;
    border-radius: var(--radius-md);
  }
  .post-cover-visual {
    height: 92px;
    margin-bottom: 12px;
  }
  .post-cover-visual.is-article-hero {
    height: 136px;
    margin-bottom: 16px;
  }
  .post-cover-visual.is-article-hero.has-ai-svg {
    height: auto;
    min-height: 136px;
    max-height: 260px;
    padding: 8px;
  }
  .post-cover-visual.is-article-hero.has-ai-svg > svg {
    max-height: 242px;
  }
  .sm-svg-zoom-btn {
    top: 8px;
    right: 8px;
    padding: 3px 8px;
    font-size: 10.5px;
  }
  .sm-ai-diagram {
    margin: 16px 0;
    padding: 10px;
    border-radius: 12px;
  }
  .post-title {
    font-size: 18.5px;
  }
  .brand-title {
    font-size: 16px;
  }
  .mobile-portal-btn {
    padding: 7px 10px;
    font-size: 11.5px;
  }
  .mobile-nav-toggle {
    width: 38px;
    height: 38px;
  }
  .sm-breadcrumb {
    font-size: 11px;
    gap: 5px;
  }
  .sm-breadcrumb-cur {
    max-width: 170px;
  }
  .sm-article-toc {
    padding: 12px;
  }
  .sm-toc-link {
    font-size: 11.5px;
    padding: 5px 9px;
  }
  .sm-article-tools {
    width: 100%;
  }
  .sm-tool-btn {
    flex: 1 1 auto;
    justify-content: center;
    font-size: 11.5px;
    padding: 7px 10px;
  }
  .sm-author-card {
    padding: 14px;
  }
  .sm-author-card .btn-portal-login {
    width: 100%;
    justify-content: center;
  }
  .sm-cmd-backdrop {
    padding-top: 48px;
  }
}

/* ==========================================================================
   FUTURISTIC DATA DECK & POST TABLE ENHANCEMENTS (OPSI B)
   ========================================================================== */
.gs-post-table-wrap {
  width: 100%;
  overflow-x: auto;
  margin: 18px 0;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  background: var(--bg-card-solid);
}

.post-body table:not(.gs-table) {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  color: var(--text-main);
}

.post-body table:not(.gs-table) th {
  background: var(--bg-card-alt);
  color: var(--text-main);
  font-weight: 700;
  text-align: left;
  padding: 10px 12px;
  border-bottom: 1px solid var(--border-color);
  white-space: nowrap;
}

.post-body table:not(.gs-table) td {
  padding: 9px 12px;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-muted);
}

.post-body table:not(.gs-table) tr:hover td {
  background: rgba(37, 99, 235, 0.04);
}

.gs-deck {
  margin: 20px 0 24px;
  scroll-margin-top: 76px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  background: var(--bg-card-solid);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  text-align: left;
}

.gs-header {
  padding: 14px 16px;
  background: var(--bg-card-alt);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.gs-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.gs-icon-box {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: rgba(37, 99, 235, 0.12);
  color: var(--accent-blue);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.gs-title {
  font-family: 'Outfit', sans-serif;
  font-size: 14px;
  font-weight: 700;
  color: var(--text-main);
  line-height: 1.25;
}

.gs-subtitle {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 2px;
}

.gs-tabs {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  border-radius: 11px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-solid);
}

.gs-tab-btn {
  padding: 6px 12px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.gs-tab-btn:hover {
  color: var(--text-main);
}

.gs-tab-btn.active {
  background: var(--accent-blue);
  color: #ffffff;
  box-shadow: var(--shadow-glow);
}

.gs-toolbar {
  padding: 11px 16px;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-card-solid);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.gs-kpis {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  font-size: 12px;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.gs-kpi {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.gs-kpi strong {
  color: var(--text-main);
  font-weight: 700;
}

.gs-kpi-accent {
  color: var(--accent-blue) !important;
}

.gs-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.gs-search-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.gs-search {
  width: 195px;
  padding: 6px 10px 6px 28px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  color: var(--text-main);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 12px;
  outline: none;
  transition: border-color 0.15s ease;
}

.gs-search:focus {
  border-color: var(--accent-blue);
}

.gs-search-icon {
  position: absolute;
  left: 9px;
  width: 13px;
  height: 13px;
  color: var(--text-subtle);
  pointer-events: none;
}

.gs-toggle-btn, .gs-link-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  color: var(--text-main);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  white-space: nowrap;
  transition: all 0.15s ease;
}

.gs-toggle-btn:hover, .gs-link-btn:hover {
  border-color: var(--accent-blue);
  color: var(--accent-blue);
}

.gs-toggle-btn.active {
  background: rgba(37, 99, 235, 0.12);
  border-color: var(--accent-blue);
  color: var(--accent-blue);
}

.gs-table-wrap {
  position: relative;
  max-height: clamp(460px, 64vh, 700px);
  overflow: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  background: var(--bg-card-solid);
}

.gs-table {
  width: max-content;
  min-width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.gs-table thead th {
  position: sticky;
  top: 0;
  z-index: 3;
  background: var(--bg-card-alt);
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  padding: 9px 7px;
  border-bottom: 1px solid var(--border-color);
  text-align: center;
  white-space: nowrap;
}

.gs-table tbody td {
  padding: 8px 7px;
  border-bottom: 1px solid var(--border-color);
  text-align: center;
  color: var(--text-main);
  white-space: nowrap;
  background: var(--bg-card-solid);
}

.gs-table tbody tr.gs-row-clickable {
  cursor: pointer;
}

.gs-table tbody tr:hover td {
  background: var(--bg-card-alt);
}

.gs-table tbody tr.gs-row-clickable:active td {
  background: rgba(37, 99, 235, 0.08);
}

.gs-table .gs-col-no {
  position: sticky;
  left: 0;
  z-index: 2;
  width: 36px;
  min-width: 36px;
  padding-left: 6px;
  padding-right: 6px;
  color: var(--text-muted);
  font-family: 'Fira Code', monospace;
  font-size: 11px;
}

.gs-table .gs-col-name {
  position: sticky;
  left: 36px;
  z-index: 2;
  min-width: 155px;
  max-width: 210px;
  padding-left: 8px;
  padding-right: 10px;
  text-align: left !important;
  font-weight: 600;
  color: var(--text-main);
  border-right: 1px solid var(--border-color);
  overflow: hidden;
  text-overflow: ellipsis;
}

.gs-table thead th.gs-col-no,
.gs-table thead th.gs-col-name {
  z-index: 4;
  background: var(--bg-card-alt);
  color: var(--text-main);
}

.gs-table th.gs-col-sum {
  color: var(--accent-blue);
}

.gs-table td.gs-col-sum {
  background-color: var(--bg-card-solid);
  background-image: linear-gradient(rgba(37, 99, 235, 0.045), rgba(37, 99, 235, 0.045));
}

@media (min-width: 641px) {
  .gs-table thead th:last-child.gs-col-sum,
  .gs-table tbody td:last-child.gs-col-sum {
    position: sticky;
    right: 0;
    z-index: 2;
    border-left: 1px solid var(--border-color);
    box-shadow: -6px 0 12px rgba(2, 6, 23, 0.08);
  }
  :root[data-theme='dark'] .gs-table thead th:last-child.gs-col-sum,
  :root[data-theme='dark'] .gs-table tbody td:last-child.gs-col-sum {
    box-shadow: -8px 0 16px rgba(0, 0, 0, 0.35);
  }
  .gs-table thead th:last-child.gs-col-sum {
    z-index: 4;
    background: var(--bg-card-alt);
  }
  .gs-table tbody tr:hover td:last-child.gs-col-sum {
    background-color: var(--bg-card-alt);
  }
}

.gs-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 22px;
  padding: 0 6px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
}

.gs-chip-ok {
  background: rgba(16, 185, 129, 0.14);
  color: #059669;
  border: 1px solid rgba(16, 185, 129, 0.28);
}

.gs-chip-s {
  background: rgba(245, 158, 11, 0.14);
  color: #d97706;
  border: 1px solid rgba(245, 158, 11, 0.28);
}

.gs-chip-i {
  background: rgba(14, 165, 233, 0.14);
  color: #0284c7;
  border: 1px solid rgba(14, 165, 233, 0.28);
}

.gs-chip-a {
  background: rgba(244, 63, 94, 0.14);
  color: #e11d48;
  border: 1px solid rgba(244, 63, 94, 0.28);
}

:root[data-theme='dark'] .gs-chip-ok { color: #34d399; }
:root[data-theme='dark'] .gs-chip-s { color: #fbbf24; }
:root[data-theme='dark'] .gs-chip-i { color: #38bdf8; }
:root[data-theme='dark'] .gs-chip-a { color: #fb7185; }

.gs-chip-zero {
  font-family: 'Fira Code', monospace;
  font-size: 11px;
  color: var(--text-subtle);
}

.gs-num-hi {
  font-weight: 700;
  color: var(--accent-blue);
}

.gs-empty, .gs-loading {
  padding: 36px 16px;
  text-align: center;
  font-size: 13px;
  color: var(--text-muted);
}

.gs-footer {
  padding: 9px 16px;
  border-top: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  color: var(--text-muted);
}

.gs-footer-hint {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.gs-jump-btn {
  border: 1px solid var(--border-color);
  background: var(--bg-card-solid);
  color: var(--accent-blue);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  border-radius: 6px;
  padding: 3px 8px;
  cursor: pointer;
}

.gs-jump-btn:hover {
  border-color: var(--accent-blue);
}

.gs-iframe-fallback {
  width: 100%;
  min-height: 480px;
  border: 0;
  display: block;
}

/* Student Detail Bottom-Sheet / Modal */
.gs-detail-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9998;
  background: rgba(2, 6, 23, 0.72);
  backdrop-filter: blur(4px);
  display: none;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.gs-detail-backdrop.is-open {
  display: flex;
}

.gs-detail-card {
  width: 100%;
  max-width: 680px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-solid);
  color: var(--text-main);
  box-shadow: 0 24px 54px rgba(2, 6, 23, 0.45);
  overflow: hidden;
  text-align: left;
}

.gs-detail-head {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.gs-detail-identity {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.gs-detail-no {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: rgba(37, 99, 235, 0.14);
  border: 1px solid rgba(37, 99, 235, 0.3);
  color: var(--accent-blue);
  font-family: 'Fira Code', monospace;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.gs-detail-name {
  font-family: 'Outfit', sans-serif;
  font-size: 15px;
  font-weight: 700;
  color: var(--text-main);
  line-height: 1.25;
  overflow: hidden;
  text-overflow: ellipsis;
}

.gs-detail-sub {
  font-size: 11.5px;
  color: var(--text-muted);
  margin-top: 2px;
}

.gs-detail-close {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-solid);
  color: var(--text-main);
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.gs-detail-close:hover {
  border-color: var(--accent-blue);
  color: var(--accent-blue);
}

.gs-detail-body {
  padding: 14px 16px 18px;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.gs-detail-sec-label {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  margin: 0 0 8px;
}

.gs-detail-sum-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(92px, 1fr));
  gap: 8px;
  margin-bottom: 16px;
}

.gs-detail-sum-box {
  padding: 10px 10px;
  border-radius: 10px;
  border: 1px solid rgba(37, 99, 235, 0.25);
  background: rgba(37, 99, 235, 0.06);
  text-align: center;
}

.gs-detail-sum-lbl {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  margin-bottom: 4px;
}

.gs-detail-sum-val {
  font-family: 'Fira Code', monospace;
  font-size: 16px;
  font-weight: 800;
  color: var(--accent-blue);
}

.gs-detail-items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(74px, 1fr));
  gap: 8px;
}

.gs-detail-item {
  padding: 8px 6px;
  border-radius: 9px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.gs-detail-item-lbl {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--text-muted);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 12-inch Tablet Ergonomic Tuning (641px - 1200px, portrait & landscape) */
@media (min-width: 641px) and (max-width: 1200px) {
  .gs-header {
    padding: 13px 16px;
  }
  .gs-tab-btn {
    min-height: 38px;
    padding: 7px 14px;
    font-size: 12.5px;
  }
  .gs-toolbar {
    padding: 11px 16px;
    gap: 10px 14px;
  }
  .gs-search {
    min-height: 38px;
    width: 210px;
    font-size: 12.5px;
  }
  .gs-toggle-btn, .gs-link-btn {
    min-height: 38px;
    padding: 7px 13px;
    font-size: 12px;
  }
  .gs-table-wrap {
    max-height: clamp(460px, 64vh, 740px);
  }
  .gs-table .gs-col-name {
    min-width: 148px;
    max-width: 185px;
  }
  .gs-table tbody td {
    padding: 9px 7px;
  }
}

/* Ponsel / Mobile Ergonomic Tuning (<= 640px) - Placed AFTER base rules */
@media (max-width: 640px) {
  .gs-deck {
    margin: 14px 0 18px;
    border-radius: var(--radius-md);
  }
  .gs-header {
    padding: 10px 12px;
    gap: 8px;
  }
  .gs-icon-box {
    width: 30px;
    height: 30px;
    border-radius: 8px;
  }
  .gs-title {
    font-size: 13px;
  }
  .gs-subtitle {
    font-size: 10.5px;
  }
  .gs-tabs {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px;
  }
  .gs-tab-btn {
    min-height: 36px;
    text-align: center;
    padding: 6px;
    font-size: 11px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .gs-toolbar {
    padding: 9px 12px;
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  .gs-kpis {
    gap: 6px 12px;
    font-size: 11px;
    justify-content: space-between;
  }
  .gs-controls {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 7px;
  }
  .gs-search-wrap {
    grid-column: 1 / -1;
    width: 100%;
  }
  .gs-search {
    width: 100%;
    min-height: 36px;
    font-size: 12px;
  }
  .gs-toggle-btn, .gs-link-btn {
    min-height: 36px;
    justify-content: center;
    padding: 6px 8px;
    font-size: 11.5px;
  }
  .gs-table-wrap {
    min-height: 300px;
    max-height: 58vh;
  }
  .gs-table thead th:not(.gs-col-no):not(.gs-col-name),
  .gs-table tbody td:not(.gs-col-no):not(.gs-col-name) {
    padding: 7px 5px;
    min-width: 30px;
  }
  .gs-table .gs-col-no {
    width: 28px;
    min-width: 28px;
    max-width: 28px;
    font-size: 10px;
    padding: 7px 3px;
  }
  .gs-table .gs-col-name {
    left: 28px;
    min-width: 110px;
    max-width: 124px;
    font-size: 11px;
    padding: 7px 6px;
  }
  .gs-footer {
    padding: 8px 12px;
    font-size: 10.5px;
    gap: 5px;
  }
  .gs-detail-backdrop {
    align-items: flex-end;
    padding: 0;
  }
  .gs-detail-card {
    max-width: 100%;
    max-height: 85vh;
    border-radius: 18px 18px 0 0;
    border-bottom: none;
  }
  .gs-detail-items-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
  }
}

/* ========================================================
   AUTO ACTIVITY LAB DECK & HD LIGHTBOX (KEGIATAN KKA)
   ======================================================== */
:root[data-theme='dark'] .post-body [style*='color: black'],
:root[data-theme='dark'] .post-body [style*='color:black'],
:root[data-theme='dark'] .post-body [style*='color:#000'],
:root[data-theme='dark'] .post-body [style*='color: #000'],
:root[data-theme='dark'] .post-body [style*='color:#222'],
:root[data-theme='dark'] .post-body [style*='color: #222'],
:root[data-theme='dark'] .post-body [style*='rgb(0, 0, 0)'],
:root[data-theme='dark'] .post-body [style*='rgb(34, 34, 34)'] {
  color: var(--text-prose) !important;
}

.post-body [style*='background-color: white'],
.post-body [style*='background-color:white'],
.post-body [style*='background-color: #fff'],
.post-body [style*='background-color:#fff'],
.post-body [style*='rgb(255, 255, 255)'] {
  background-color: transparent !important;
}

.google-auto-placed,
.google-aiuf,
ins.adsbygoogle,
ins.adsbygoogle iframe {
  max-width: 100% !important;
  box-sizing: border-box !important;
}

.google-auto-placed {
  overflow: hidden !important;
}

.post > div > .google-auto-placed,
.post-meta-top + .google-auto-placed,
.post-cover-visual + .google-auto-placed,
.sm-article-toc + .google-auto-placed,
.google-auto-placed:has(.google-aiuf),
.google-aiuf,
.goog-rentry,
.google-anno-sc,
.post-body .google-anno-sc[class],
.act-deck .google-anno-sc[class],
.google-anno-t svg,
.google-anno-i,
.act-deck ins,
.act-deck .google-auto-placed,
.act-deck .google-anno-skip,
.gs-deck ins,
.gs-deck .google-auto-placed,
.post-cover-visual ins,
.post-cover-visual .google-auto-placed,
.post-title ins,
.post-title .google-auto-placed,
.post-meta-top ins,
.post-meta-top .google-auto-placed,
.sm-breadcrumb ins,
.sm-article-toc ins,
.sm-article-tools ins,
#sm-cmd-search-modal ins {
  display: none !important;
  visibility: hidden !important;
  width: 0 !important;
  height: 0 !important;
  overflow: hidden !important;
  pointer-events: none !important;
}

.post-body a.google-anno {
  color: inherit !important;
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
  margin: 0 !important;
  text-decoration: none !important;
  font-weight: inherit !important;
  pointer-events: none !important;
}

.act-deck {
  margin: 22px 0 26px;
  scroll-margin-top: 76px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  background: var(--bg-card-solid);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  text-align: left;
}

.act-header {
  padding: 14px 16px;
  background: var(--bg-card-alt);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.act-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.act-icon-box {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: rgba(37, 99, 235, 0.12);
  border: 1px solid rgba(56, 189, 248, 0.25);
  color: var(--accent-blue);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.act-title {
  font-family: 'Outfit', sans-serif;
  font-size: 14.5px;
  font-weight: 700;
  color: var(--text-main);
  line-height: 1.25;
}

.act-subtitle {
  font-size: 11.5px;
  color: var(--text-muted);
  margin-top: 2px;
}

.act-toolbar {
  padding: 11px 16px;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-card-solid);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.act-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.act-filter-btn {
  padding: 7px 12px;
  min-height: 36px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  color: var(--text-muted);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.act-filter-btn:hover {
  color: var(--text-main);
  border-color: var(--accent-blue);
}

.act-filter-btn.active {
  background: var(--accent-blue);
  border-color: var(--accent-blue);
  color: #ffffff;
}

.act-search-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.act-search {
  width: 210px;
  min-height: 36px;
  padding: 6px 10px 6px 30px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  color: var(--text-main);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 12px;
  outline: none;
}

.act-search:focus {
  border-color: var(--accent-blue);
}

.act-search-icon {
  position: absolute;
  left: 10px;
  width: 13px;
  height: 13px;
  color: var(--text-subtle);
  pointer-events: none;
}

.act-stack {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.act-card {
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  overflow: hidden;
  transition: border-color 0.15s ease;
}

.act-card.is-open {
  border-color: rgba(56, 189, 248, 0.45);
}

.act-card-head {
  width: 100%;
  border: none;
  background: transparent;
  padding: 12px 14px;
  min-height: 52px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
  cursor: pointer;
  color: var(--text-main);
  font-family: inherit;
}

.act-card-head:hover {
  background: rgba(56, 189, 248, 0.04);
}

.act-head-info {
  min-width: 0;
  flex: 1;
}

.act-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.act-num-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 6px;
  font-family: 'Fira Code', monospace;
  font-size: 11px;
  font-weight: 700;
  background: rgba(245, 158, 11, 0.14);
  color: #b45309;
  border: 1px solid rgba(245, 158, 11, 0.28);
}

:root[data-theme='dark'] .act-num-badge {
  color: #fbbf24;
}

.act-num-badge.is-newest {
  background: rgba(16, 185, 129, 0.14);
  color: #047857;
  border-color: rgba(16, 185, 129, 0.3);
}

:root[data-theme='dark'] .act-num-badge.is-newest {
  color: #34d399;
}

.act-date {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-muted);
}

.act-has-task {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 5px;
  font-size: 10.5px;
  font-weight: 700;
  background: rgba(56, 189, 248, 0.12);
  color: var(--accent-blue);
}

.act-mod-title {
  font-family: 'Outfit', sans-serif;
  font-size: 14.5px;
  font-weight: 700;
  color: var(--text-main);
  line-height: 1.35;
}

.act-chevron {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-solid);
  color: var(--text-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 11px;
  transition: transform 0.15s ease;
}

.act-card.is-open .act-chevron {
  transform: rotate(180deg);
  color: var(--accent-blue);
}

.act-card-body {
  display: none;
  padding: 14px;
  border-top: 1px solid var(--border-color);
  background: var(--bg-card-solid);
}

.act-card.is-open .act-card-body {
  display: block;
}

.act-kd {
  font-size: 13px;
  color: var(--text-muted);
  margin-bottom: 10px;
  line-height: 1.55;
}

.act-kd strong {
  color: var(--text-main);
}

.act-focus {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(37, 99, 235, 0.24);
  background: rgba(37, 99, 235, 0.08);
  color: var(--text-main);
  font-size: 13px;
  line-height: 1.55;
  margin-bottom: 12px;
}

.act-list-label {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.act-list {
  list-style: none;
  margin: 0 0 12px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.act-list li {
  position: relative;
  padding-left: 22px;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text-main);
}

.act-list li::before {
  content: '\\2713';
  position: absolute;
  left: 0;
  top: 0;
  color: #10b981;
  font-weight: 800;
  font-size: 12px;
}

.act-list li.act-li-num {
  padding-left: 0;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.act-list li.act-li-num::before {
  content: none;
}

.act-num-prefix {
  font-family: 'Fira Code', monospace;
  font-size: 12px;
  font-weight: 800;
  color: #10b981;
  min-width: 24px;
  flex-shrink: 0;
  padding-top: 2px;
}

.act-code {
  font-family: 'Fira Code', monospace;
  font-size: 0.86em;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 5px;
  background: rgba(56, 189, 248, 0.14);
  border: 1px solid rgba(56, 189, 248, 0.26);
  color: var(--accent-blue);
}

.act-note {
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-muted);
  margin: 0 0 10px;
}

.act-outcome {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(16, 185, 129, 0.28);
  background: rgba(16, 185, 129, 0.09);
  color: var(--text-main);
  font-size: 13px;
  line-height: 1.55;
  margin-bottom: 12px;
}

.act-media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.act-media-btn {
  position: relative;
  display: block;
  width: 100%;
  padding: 6px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: #ffffff;
  cursor: zoom-in;
  overflow: hidden;
  transition: border-color 0.15s ease;
}

.act-media-btn:hover {
  border-color: var(--accent-blue);
}

.act-media-btn img {
  width: 100%;
  max-height: 170px;
  object-fit: contain;
  display: block;
  margin: 0 auto;
}

.act-media-tag {
  position: absolute;
  right: 8px;
  bottom: 8px;
  padding: 3px 8px;
  border-radius: 6px;
  background: rgba(7, 11, 20, 0.85);
  color: #ffffff;
  font-size: 10.5px;
  font-weight: 700;
}

.act-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 4px;
}

.act-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 8px 14px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: var(--bg-card-alt);
  color: var(--text-main) !important;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 12.5px;
  font-weight: 700;
  text-decoration: none !important;
  transition: transform 0.12s ease, opacity 0.15s ease;
}

.act-btn:hover {
  transform: translateY(-1px);
  opacity: 0.94;
}

.act-btn-module,
.act-btn-essay {
  background: #2563eb;
  border-color: #3b82f6;
  color: #ffffff !important;
}

.act-btn-submit {
  background: #059669;
  border-color: #10b981;
  color: #ffffff !important;
}

.act-lightbox {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(2, 6, 23, 0.86);
  backdrop-filter: blur(4px);
  display: none;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.act-lightbox.is-visible {
  display: flex;
}

.act-lightbox-card {
  width: 100%;
  max-width: 920px;
  border-radius: 16px;
  background: #0b1222;
  border: 1px solid rgba(148, 163, 184, 0.25);
  padding: 12px 14px;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.5);
}

.act-lightbox-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  margin-bottom: 10px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.18);
  color: #f8fafc;
  font-size: 12.5px;
  font-weight: 700;
}

.act-lightbox-close {
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(30, 41, 59, 0.9);
  color: #f8fafc;
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.act-lightbox-imgwrap {
  max-height: 78vh;
  overflow: auto;
  background: #ffffff;
  border-radius: 10px;
  padding: 8px;
  text-align: center;
}

.act-lightbox-imgwrap.is-svg-mode {
  background: var(--cov-bg-grad);
  border: 1px solid var(--border-color);
  padding: 14px;
}

.act-lightbox-imgwrap.is-svg-mode svg {
  width: 100%;
  min-width: 640px;
  height: auto;
  display: block;
  margin: 0 auto;
}

.act-lightbox-imgwrap img {
  max-width: 100%;
  height: auto;
}

@media (max-width: 640px) {
  .act-stack {
    padding: 12px;
  }
  .act-search-wrap,
  .act-search {
    width: 100%;
  }
  .act-btn {
    flex: 1 1 auto;
    justify-content: center;
  }
}

@media print {
  body {
    background: #ffffff !important;
    background-image: none !important;
    color: #0f172a !important;
    padding: 0 !important;
  }
  #reading-progress,
  #header-wrapper,
  #sidebar-wrapper,
  #site-footer,
  .mobile-bottom-bar,
  .mobile-drawer,
  .drawer-backdrop,
  .sm-cmd-backdrop,
  .sm-article-tools,
  .sm-article-toc,
  .sm-svg-zoom-btn,
  #blog-pager,
  .bento-stage,
  .act-toolbar,
  .act-actions,
  .gs-toolbar,
  .code-copy-btn,
  ins,
  .adsbygoogle,
  .google-auto-placed {
    display: none !important;
  }
  #wrapper,
  #content-wrapper,
  .post {
    max-width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    box-shadow: none !important;
    background: #ffffff !important;
  }
  .act-card,
  .act-card-body,
  .sm-ai-diagram {
    display: block !important;
    break-inside: avoid;
    border-color: #cbd5e1 !important;
    background: #ffffff !important;
    color: #0f172a !important;
  }
  .post-body,
  .post-body p,
  .post-title,
  .post-title a,
  .act-mod-title,
  .act-list li {
    color: #0f172a !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
]]></b:skin>
  <script type='text/javascript'>
  //<![CDATA[
  (function() {
    try {
      var saved = localStorage.getItem('simonmurd_theme');
      document.documentElement.setAttribute('data-theme', saved === 'light' ? 'light' : 'dark');
    } catch (e) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  })();
  //]]>
  </script>
</head>
<body>

  <!-- Top Scroll Reading Progress Bar -->
  <div id='reading-progress'></div>

  <!-- ========================================================
       TOP HEADER & NAVBAR
       ======================================================== -->
  <header id='header-wrapper'>
    <div class='header-container'>
      <div class='brand-wrapper'>
        <div aria-hidden='true' class='brand-badge'>
          <svg fill='none' viewBox='0 0 40 40'>
            <defs>
              <linearGradient gradientUnits='userSpaceOnUse' id='sm-hdr-s-b' x1='2' x2='38' y1='2' y2='38'>
                <stop offset='0%' stop-color='#3b82f6'/>
                <stop offset='50%' stop-color='#38bdf8'/>
                <stop offset='100%' stop-color='#22d3ee'/>
              </linearGradient>
              <linearGradient gradientUnits='userSpaceOnUse' id='sm-hdr-s-f' x1='4' x2='36' y1='4' y2='36'>
                <stop offset='0%' stop-color='#1d4ed8' stop-opacity='0.32'/>
                <stop offset='100%' stop-color='#06b6d4' stop-opacity='0.12'/>
              </linearGradient>
              <linearGradient gradientUnits='userSpaceOnUse' id='sm-hdr-s-m' x1='12' x2='28' y1='11' y2='30'>
                <stop offset='0%' stop-color='#ffffff'/>
                <stop offset='55%' stop-color='#bae6fd'/>
                <stop offset='100%' stop-color='#22d3ee'/>
              </linearGradient>
            </defs>
            <polygon fill='#070b14' points='9,2.5 34.5,2.5 37.5,5.5 37.5,31 31,37.5 5.5,37.5 2.5,34.5 2.5,9' stroke='url(#sm-hdr-s-b)' stroke-width='1.6'/>
            <polygon fill='url(#sm-hdr-s-f)' points='10.5,5.5 32.5,5.5 34.5,7.5 34.5,29.5 29.5,34.5 7.5,34.5 5.5,32.5 5.5,10.5'/>
            <path d='M2.5 13.5 V9 L9 2.5 H13.5' stroke='#22d3ee' stroke-opacity='0.7' stroke-width='1.4'/>
            <path d='M37.5 26.5 V31 L31 37.5 H26.5' stroke='#38bdf8' stroke-opacity='0.7' stroke-width='1.4'/>
            <path d='M27 11.5 H15.5 L12 15 V17.8 L15 20 H25 L28 22.2 V25.5 L24.5 29 H13' stroke='url(#sm-hdr-s-m)' stroke-linecap='square' stroke-linejoin='miter' stroke-width='2.8'/>
            <circle cx='27' cy='11.5' fill='#22d3ee' r='2.1'/>
            <circle cx='13' cy='29' fill='#38bdf8' r='2.1'/>
          </svg>
        </div>
        <a class='brand-title' expr:href='data:blog.homepageUrl'><data:blog.title/></a>
      </div>

      <!-- Desktop Navigation Menu -->
      <nav id='navigated'>
        <ul>
          <li><a expr:href='data:blog.homepageUrl'>Beranda</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Pemrograman%20Web%20XI'>Koding</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Komputer%20dan%20Jaringan%20Dasar'>TJKT</a></li>
          <li><a href='https://www.simonmurd.com/search/label/KURIKULUM'>Kurikulum</a></li>
        </ul>
        <button aria-label='Cari Materi Cepat' class='btn-cmd-search' id='btn-cmd-search' title='Cari Materi Cepat (Ctrl+K)' type='button'>
          <svg fill='none' height='14' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='14'><circle cx='11' cy='11' r='8'/><path d='m21 21-4.3-4.3'/></svg>
          <span>Cari</span>
          <kbd class='btn-cmd-kbd'>Ctrl K</kbd>
        </button>
        <button aria-label='Ganti Tema Terang atau Gelap' class='btn-theme-toggle' id='btn-theme-toggle' title='Ganti Tema Terang / Gelap' type='button'>
          <svg class='theme-icon-sun' fill='none' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24'><circle cx='12' cy='12' r='4'/><path d='M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41'/></svg>
          <svg class='theme-icon-moon' fill='none' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24'><path d='M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'/></svg>
        </button>
      </nav>

      <!-- Mobile Header Actions -->
      <div class='mobile-header-actions'>
        <button aria-label='Ganti Tema' class='btn-theme-toggle' id='btn-theme-toggle-mobile' type='button'>
          <svg class='theme-icon-sun' fill='none' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24'><circle cx='12' cy='12' r='4'/><path d='M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41'/></svg>
          <svg class='theme-icon-moon' fill='none' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24'><path d='M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'/></svg>
        </button>
        <button aria-label='Buka Portal Siswa' class='mobile-portal-btn' id='btn-mobile-portal' type='button'>
          <span>🔒</span>
          <span>Portal</span>
        </button>
        <button aria-label='Buka Menu Navigasi' class='mobile-nav-toggle' id='btn-open-drawer' type='button'>
          <svg fill='none' height='24' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24' width='24'><line x1='3' x2='21' y1='12' y2='12'/><line x1='3' x2='21' y1='6' y2='6'/><line x1='3' x2='21' y1='18' y2='18'/></svg>
        </button>
      </div>
    </div>
  </header>

  <!-- ========================================================
       MAIN WRAPPER & SIDEBAR
       ======================================================== -->
  <div id='wrapper'>
    <div id='content-wrapper'>
      <b:attr cond='data:blog.pageType == &quot;item&quot;' name='class' value='single-focus-mode'/>
      <b:attr cond='data:blog.pageType == &quot;static_page&quot;' name='class' value='single-focus-mode'/>
      
      <!-- MAIN BLOG POST FEED -->
      <main id='main-wrapper'>
        <b:section class='main' id='main' showaddelement='yes'>
          <b:widget id='Blog1' locked='true' title='Blog Posts' type='Blog' version='1'>
            <b:includable id='main' var='top'>
              <!-- Option 3: Bento Command Deck + 3 Grade Track Cards (Homepage without filter) -->
              <b:if cond='data:blog.pageType == &quot;index&quot;'>
                <b:if cond='!data:blog.searchLabel'>
                  <b:if cond='!data:blog.searchQuery'>
                    <div class='bento-stage'>
                      <div class='hero-tech-card'>
                        <span aria-hidden='true' class='noc-corner-tl'/>
                        <span aria-hidden='true' class='noc-corner-br'/>
                        <svg aria-hidden='true' class='hero-topology-svg' fill='none' viewBox='0 0 240 240'>
                          <circle cx='120' cy='120' r='88' stroke='currentColor' stroke-dasharray='4 4' stroke-width='1.2'/>
                          <circle cx='120' cy='120' r='54' stroke='currentColor' stroke-width='1.2'/>
                          <path d='M40 120H200M120 40V200M64 64L176 176M176 64L64 176' stroke='currentColor' stroke-width='0.9'/>
                          <circle cx='120' cy='66' fill='currentColor' r='3.5'/>
                          <circle cx='174' cy='120' fill='currentColor' r='3.5'/>
                          <circle cx='120' cy='174' fill='currentColor' r='3.5'/>
                          <circle cx='66' cy='120' fill='currentColor' r='3.5'/>
                        </svg>
                        <div class='hero-kicker'>
                          <span>Kurikulum Merdeka 2026/2027</span>
                          <span>&#183;</span>
                          <span class='hero-kicker-sub'>SMKN 1 Singkawang &amp; SMK Mudita</span>
                        </div>
                        <h1 class='hero-heading'>
                          Eksplorasi <span class='hero-heading-accent'>Jaringan Komputer, Cisco &amp; Pemrograman Web</span>
                        </h1>
                        <p class='hero-sub'>
                          Bento Lab Hub siswa Teknik Jaringan Komputer &amp; Telekomunikasi. Akses modul CLI, praktikum subnetting VLSM, serta nilai dan presensi real-time.
                        </p>
                        <div class='hero-actions-row'>
                          <div class='hero-quick-chips'>
                            <a class='hero-chip' href='https://www.simonmurd.com/search/label/Cisco%20Packet%20Tracer'>Cisco Packet Tracer</a>
                            <a class='hero-chip' href='https://www.simonmurd.com/search/label/Pemrograman%20Web%20XI'>Pemrograman Web XI</a>
                            <a class='hero-chip' href='https://www.simonmurd.com/search/label/Absen'>Nilai &amp; Absen Live</a>
                          </div>
                          <a class='bento-spotlight-tile' href='https://www.simonmurd.com/search/label/Absen'>
                            <div>
                              <div class='bento-spotlight-kicker'>Spotlight Live Sheet</div>
                              <div class='bento-spotlight-title'>KKA XI &#183; Nilai &amp; Absensi</div>
                            </div>
                            <span class='hero-portal-arrow'>&#8594;</span>
                          </a>
                        </div>
                      </div>

                      <div class='bento-tracks'>
                        <a class='bento-track-card' href='https://www.simonmurd.com/search/label/Komputer%20dan%20Jaringan%20Dasar'>
                          <div class='bento-track-meta'>Fase E &#183; Kelas X</div>
                          <div class='bento-track-title'>Kelas X TJKT</div>
                          <div class='bento-track-desc'>Dasar Kejuruan, Jaringan Dasar &amp; Koding Awal</div>
                        </a>
                        <a class='bento-track-card' href='https://www.simonmurd.com/search/label/Perencanaan%20dan%20Pengalamatan%20Jaringan'>
                          <div class='bento-track-meta'>Fase F &#183; Kelas XI</div>
                          <div class='bento-track-title'>Kelas XI TJKT</div>
                          <div class='bento-track-desc'>VLSM Subnetting, ASJ, Web XI &amp; KKA Live</div>
                        </a>
                        <a class='bento-track-card' href='https://www.simonmurd.com/search/label/Cisco%20Packet%20Tracer'>
                          <div class='bento-track-meta'>Fase F &#183; Kelas XII</div>
                          <div class='bento-track-title'>Kelas XII TJKT</div>
                          <div class='bento-track-desc'>Cisco VLAN, Trunking, AIJ Server &amp; UKK</div>
                        </a>
                      </div>
                    </div>
                  </b:if>
                </b:if>
              </b:if>

              <!-- Status banner for label / search filters -->
              <b:include data='top' name='status-message'/>

              <!-- Blog Posts Loop (Standar 8 Postingan Beranda: Grid 2x4 responsif; atur Blogger "Number of posts on main page" = 8) -->
              <div class='posts-feed-grid' data-home-post-standard='8'>
              <b:loop values='data:posts' var='post'>
                <article class='post' itemscope='itemscope' itemtype='https://schema.org/BlogPosting'>
                  <div>
                    <div class='post-meta-top'>
                      <span class='post-category-text'>
                        <b:if cond='data:post.labels'>
                          <b:loop values='data:post.labels' var='label'>
                            <b:if cond='data:label.isLast == &quot;true&quot;'>
                              <data:label.name/>
                            </b:if>
                          </b:loop>
                        <b:else/>
                          Materi Kejuruan
                        </b:if>
                      </span>
                      <span>&#183;</span>
                      <span class='post-date'><b:if cond='data:post.dateHeader'><data:post.dateHeader/><b:else/><b:if cond='data:post.timestamp'><data:post.timestamp/><b:else/>Terbaru</b:if></b:if></span>
                      <span>&#183;</span>
                      <span class='post-reading-time'>5 menit baca</span>
                    </div>

                    <h2 class='post-title' itemprop='headline'>
                      <a expr:href='data:post.url' itemprop='url'><data:post.title/></a>
                    </h2>

                    <div class='post-body' itemprop='articleBody'>
                      <b:if cond='data:blog.pageType == &quot;item&quot;'>
                        <data:post.body/>
                      <b:else/>
                        <b:if cond='data:blog.pageType == &quot;static_page&quot;'>
                          <data:post.body/>
                        <b:else/>
                          <p><b:if cond='data:post.snippet'><data:post.snippet/><b:else/><data:post.title/></b:if></p>
                        </b:if>
                      </b:if>
                    </div>
                  </div>

                  <footer class='post-footer'>
                    <div class='post-labels-list'>
                      <b:loop values='data:post.labels' var='label'>
                        <a class='post-label-tag' expr:href='data:label.url'>#<data:label.name/></a>
                      </b:loop>
                    </div>
                    <b:if cond='data:blog.pageType == &quot;item&quot;'>
                      <div class='sm-article-tools' id='sm-article-tools'/>
                    <b:else/>
                      <a class='post-readmore' expr:href='data:post.url' style='font-weight:700; font-size:13.5px; display:inline-flex; align-items:center; gap:4px;'>
                        Buka Materi &#8594;
                      </a>
                    </b:if>
                  </footer>
                  <b:if cond='data:blog.pageType == &quot;item&quot;'>
                    <div class='sm-author-card'>
                      <div class='sm-author-left'>
                        <div aria-hidden='true' class='sm-author-badge'>SM</div>
                        <div>
                          <div class='sm-author-info-title'>Simon Murdani Yusuf &#183; Pendidik TJKT</div>
                          <div class='sm-author-info-sub'>Kurikulum Merdeka SMKN 1 Singkawang &amp; SMK Mudita &#183; Materi, LKPD &amp; Presensi Terverifikasi</div>
                        </div>
                      </div>
                      <a class='btn-portal-login' expr:href='data:blog.homepageUrl' style='padding:7px 14px !important; font-size:12px !important;'>Semua Modul &#8594;</a>
                    </div>
                  </b:if>
                </article>
              </b:loop>
              </div>

              <!-- Empty state fallback if no posts match query -->
              <b:if cond='data:posts.size == 0'>
                <div style='text-align: center; padding: 50px 20px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-lg); margin-bottom: 24px;'>
                  <div style='font-size: 36px; margin-bottom: 12px;'>🔍</div>
                  <h3 style='font-size: 18px; font-weight: 800; margin-bottom: 8px;'>Belum Ada Postingan</h3>
                  <p style='color: var(--text-muted); font-size: 13.5px; margin-bottom: 18px;'>Tidak ditemukan artikel untuk label atau kriteria penelusuran ini.</p>
                  <a expr:href='data:blog.homepageUrl' class='btn-portal-login' style='display: inline-flex;'>Kembali ke Beranda</a>
                </div>
              </b:if>

              <!-- Pagination (Next / Previous) -->
              <b:include name='nextprev'/>
            </b:includable>

            <!-- Status Message Includable -->
            <b:includable id='status-message'>
              <b:if cond='data:navMessage'>
                <div class='status-msg-wrap' style='margin-bottom: 24px; padding: 14px 18px; border-radius: 12px; background: #eff6ff; border: 1px solid #bfdbfe; color: #1e40af; font-size: 13.5px; font-weight: 600; display: flex; align-items: center; justify-content: space-between; gap: 12px;'>
                  <div style='display: flex; align-items: center; gap: 8px;'>
                    <span>📌</span>
                    <span><data:navMessage/></span>
                  </div>
                  <a expr:href='data:blog.homepageUrl' style='font-size: 12px; font-weight: 700; color: #2563eb; text-decoration: underline; white-space: nowrap;'>
                    Lihat Semua &#8594;
                  </a>
                </div>
              </b:if>
            </b:includable>

            <!-- Navigation Pager Includable -->
            <b:includable id='nextprev'>
              <div class='blog-pager' id='blog-pager' style='display: flex; justify-content: space-between; align-items: center; margin: 30px 0; padding: 14px 20px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); font-size: 13px; font-weight: 700;'>
                <div>
                  <b:if cond='data:newerPageUrl'>
                    <a class='blog-pager-newer-link' expr:href='data:newerPageUrl' style='display: inline-flex; align-items: center; gap: 6px; color: var(--accent-blue);'>
                      &#8592; Lebih Baru
                    </a>
                  </b:if>
                </div>
                <div>
                  <a class='home-link' expr:href='data:blog.homepageUrl' style='color: var(--text-muted);'>
                    Beranda
                  </a>
                </div>
                <div>
                  <b:if cond='data:olderPageUrl'>
                    <a class='blog-pager-older-link' expr:href='data:olderPageUrl' style='display: inline-flex; align-items: center; gap: 6px; color: var(--accent-blue);'>
                      Sebelumnya &#8594;
                    </a>
                  </b:if>
                </div>
              </div>
            </b:includable>
          </b:widget>
        </b:section>
      </main>

      <!-- SIDEBAR (CATEGORIZED ACCORDION & CONTACTS) -->
      <aside id='sidebar-wrapper'>
        
        <!-- Guru / Instructor Card (Single Unified Portal Siswa) -->
        <div class='sidebar-card' id='portal-siswa-card'>
          <div class='author-profile-box'>
            <div aria-hidden='true' class='author-avatar'>
              <svg fill='none' viewBox='0 0 52 52'>
                <defs>
                  <linearGradient gradientUnits='userSpaceOnUse' id='sm-sid-b' x1='2' x2='50' y1='2' y2='50'>
                    <stop offset='0%' stop-color='#2563eb'/>
                    <stop offset='50%' stop-color='#38bdf8'/>
                    <stop offset='100%' stop-color='#22d3ee'/>
                  </linearGradient>
                  <linearGradient gradientUnits='userSpaceOnUse' id='sm-sid-f' x1='6' x2='46' y1='6' y2='46'>
                    <stop offset='0%' stop-color='#1e3a8a' stop-opacity='0.38'/>
                    <stop offset='100%' stop-color='#0891b2' stop-opacity='0.14'/>
                  </linearGradient>
                  <linearGradient gradientUnits='userSpaceOnUse' id='sm-sid-m' x1='26' x2='42' y1='18' y2='34'>
                    <stop offset='0%' stop-color='#38bdf8'/>
                    <stop offset='100%' stop-color='#22d3ee'/>
                  </linearGradient>
                </defs>
                <polygon fill='#070b14' points='11,2.5 41,2.5 49.5,11 49.5,41 41,49.5 11,49.5 2.5,41 2.5,11' stroke='url(#sm-sid-b)' stroke-width='1.75'/>
                <polygon fill='url(#sm-sid-f)' points='13,6 39,6 46,13 46,39 39,46 13,46 6,39 6,13' stroke='#38bdf8' stroke-opacity='0.22' stroke-width='0.9'/>
                <path d='M20 9.5 H32 M20 42.5 H32' stroke='#38bdf8' stroke-linecap='round' stroke-opacity='0.55' stroke-width='1.3'/>
                <path d='M21.5 18.5 H13.5 L11 21 V23.4 L13.5 25.4 H19.5 L22 27.4 V30.5 L19.5 33 H11' stroke='#f8fafc' stroke-linecap='square' stroke-linejoin='miter' stroke-width='2.55'/>
                <path d='M26.5 33 V18.5 L33.75 26.8 L41 18.5 V33' stroke='url(#sm-sid-m)' stroke-linecap='square' stroke-linejoin='miter' stroke-width='2.55'/>
                <circle cx='11' cy='33' fill='#38bdf8' r='1.9'/>
                <circle cx='41' cy='18.5' fill='#22d3ee' r='1.9'/>
              </svg>
            </div>
            <div>
              <div class='author-name'>Simon Murdani Yusuf</div>
              <div class='author-role'>Pendidik TJKT &amp; Pemrograman</div>
            </div>
          </div>
          <div class='author-meta-line'>
            SMKN 1 Singkawang &#183; SMK Mudita &#183; Fase E &amp; F
          </div>
          <div class='portal-tab-widget'>
            <div class='portal-tab-header'>
              <span class='portal-tab-heading'>🔒 Portal Siswa</span>
              <span class='portal-tab-sub'>Pilih Linktree</span>
            </div>
            <div class='portal-tab-buttons'>
              <button class='portal-tab-btn active' data-portal-tab='portal-1' type='button'>SMKN 1</button>
              <button class='portal-tab-btn' data-portal-tab='portal-2' type='button'>LKPD</button>
              <button class='portal-tab-btn' data-portal-tab='portal-3' type='button'>Mudita</button>
            </div>
            <div class='portal-tab-panel active' data-portal-panel='portal-1'>
              <div class='portal-tab-panel-top'>
                <span class='portal-tab-panel-title'>Portal SMKN 1</span>
                <span class='portal-tab-badge'>Utama</span>
              </div>
              <p class='portal-tab-desc'>Tautan pembelajaran, absensi kelas, dan informasi akademik SMKN 1 Singkawang.</p>
              <a class='btn-portal-login' href='https://linktr.ee/simonmurdani' rel='noopener noreferrer' style='width:100%; justify-content:center; font-size:12.5px;' target='_blank'>
                <span>🚀</span> Buka Portal SMKN 1
              </a>
            </div>
            <div class='portal-tab-panel' data-portal-panel='portal-2'>
              <div class='portal-tab-panel-top'>
                <span class='portal-tab-panel-title'>Portal LKPD Siswa</span>
                <span class='portal-tab-badge'>LKPD</span>
              </div>
              <p class='portal-tab-desc'>Portal siswa, pengumpulan tugas LKPD, dan materi web/koding.</p>
              <a class='btn-portal-login' href='https://linktr.ee/simonmurd' rel='noopener noreferrer' style='width:100%; justify-content:center; font-size:12.5px;' target='_blank'>
                <span>🚀</span> Buka Portal LKPD
              </a>
            </div>
            <div class='portal-tab-panel' data-portal-panel='portal-3'>
              <div class='portal-tab-panel-top'>
                <span class='portal-tab-panel-title'>Portal SMK Mudita (TJKT)</span>
                <span class='portal-tab-badge'>Mudita</span>
              </div>
              <p class='portal-tab-desc'>Portal khusus TJKT SMK Mudita, lab Cisco, dan administrasi jaringan.</p>
              <a class='btn-portal-login' href='https://linktr.ee/SimonMurdaniYusuf_TJKT' rel='noopener noreferrer' style='width:100%; justify-content:center; font-size:12.5px;' target='_blank'>
                <span>🚀</span> Buka Portal Mudita
              </a>
            </div>
          </div>
        </div>

        <!-- Categorized Nav Accordion Widget -->
        <div class='sidebar-card'>
          <h3 class='sidebar-title'>
            <span>Kategori &amp; Kurikulum</span>
            <span style='font-size:11px; font-weight:600; color:var(--accent-blue);'>SMK 2025/2026</span>
          </h3>

          <div class='curriculum-accordion'>
            <!-- Fase E (Kelas X) -->
            <div class='curriculum-accordion-item active'>
              <button class='accordion-header-btn' type='button'>
                <span>📘 Fase E (Kelas X TJKT)</span>
                <span class='accordion-icon'>&#9654;</span>
              </button>
              <div class='accordion-content-panel'>
                <ul class='curriculum-sublinks'>
                  <li><a href='https://www.simonmurd.com/search/label/Dasar%20Dasar%20Kejuruan%20rev%202025'>0. Dasar Kejuruan Rev 2025</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/Komputer%20dan%20Jaringan%20Dasar'>Komputer &amp; Jaringan Dasar</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/Pemrograman%20Dasar'>Pemrograman Dasar</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/Sistem%20Komputer'>Sistem Komputer</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/Desain%20Grafis'>Desain Grafis</a></li>
                </ul>
              </div>
            </div>

            <!-- Fase F XI (Kelas XI) -->
            <div class='curriculum-accordion-item'>
              <button class='accordion-header-btn' type='button'>
                <span>📗 Fase F (Kelas XI TJKT)</span>
                <span class='accordion-icon'>&#9654;</span>
              </button>
              <div class='accordion-content-panel'>
                <ul class='curriculum-sublinks'>
                  <li><a href='https://www.simonmurd.com/search/label/Perencanaan%20dan%20Pengalamatan%20Jaringan'>1. Perencanaan &amp; Pengalamatan</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/Teknologi%20Jaringan%20Kabel%20dan%20Nirkabel'>2. Jaringan Kabel &amp; Nirkabel</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/Keamanan%20Jaringan'>3. Keamanan Jaringan XI</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/Administrasi%20Sistem%20Jaringan%20XI'>Administrasi Sistem Jaringan XI</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/Pemrograman%20Web%20XI'>Pemrograman Web XI</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/Teknologi%20Layanan%20Jaringan%20XI'>Teknologi Layanan Jaringan XI</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/PKWU%20XI'>PKWU XI</a></li>
                </ul>
              </div>
            </div>

            <!-- Fase F XII (Kelas XII) -->
            <div class='curriculum-accordion-item'>
              <button class='accordion-header-btn' type='button'>
                <span>📙 Fase F (Kelas XII TJKT)</span>
                <span class='accordion-icon'>&#9654;</span>
              </button>
              <div class='accordion-content-panel'>
                <ul class='curriculum-sublinks'>
                  <li><a href='https://www.simonmurd.com/search/label/Konfigurasi%20Perangkat%20Jaringan'>4. Konfigurasi Perangkat Jaringan</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/Administrasi%20Sistem%20Jaringan'>5. Administrasi Sistem Jaringan</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/Administrasi%20Insfrastruktur%20Jaringan%20XII'>Administrasi Infrastruktur XII</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/Teknologi%20Layanan%20Jaringan%20XII'>Teknologi Layanan Jaringan XII</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/PKWU%20XII'>PKWU XII</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/Cisco%20Packet%20Tracer'>Cisco Packet Tracer Lab</a></li>
                </ul>
              </div>
            </div>

            <!-- Absensi Siswa & Administrasi -->
            <div class='curriculum-accordion-item'>
              <button class='accordion-header-btn' type='button'>
                <span>📋 Absensi &amp; Kurikulum</span>
                <span class='accordion-icon'>&#9654;</span>
              </button>
              <div class='accordion-content-panel'>
                <ul class='curriculum-sublinks'>
                  <li><a href='https://www.simonmurd.com/search/label/Absen'>Absensi Digital Siswa</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/KURIKULUM'>Dokumen &amp; Modul Ajar</a></li>
                  <li><a href='https://www.simonmurd.com/search/label/UKK'>Persiapan Uji Kompetensi (UKK)</a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- Latin Philosophy Card -->
        <div class='sidebar-card'>
          <h3 class='sidebar-title'>Motto Pembelajaran</h3>
          <div class='quote-latin-card'>
            &#8220;Memores acti prudentes future. Necessitas etiam timidos fortes facit. Nil volentibus arduum.&#8221;
            <div style='margin-top:8px; font-style:normal; font-size:11.5px; color:var(--text-subtle);'>
              (Mengingat masa lalu, bijak di masa depan. Tidak ada yang sulit bagi mereka yang bertekad.)
            </div>
          </div>
        </div>

      </aside>

    </div>
  </div>

  <!-- ========================================================
       MOBILE OFFCANVAS DRAWER (SLIDE-IN MENU)
       ======================================================== -->
  <div class='drawer-backdrop' id='drawer-backdrop'></div>
  <div class='mobile-drawer' id='mobile-drawer'>
    <div class='drawer-header'>
      <div class='brand-wrapper'>
        <div aria-hidden='true' class='brand-badge' style='width:32px; height:32px;'>
          <svg fill='none' viewBox='0 0 40 40'>
            <defs>
              <linearGradient gradientUnits='userSpaceOnUse' id='sm-drw-s-b' x1='2' x2='38' y1='2' y2='38'>
                <stop offset='0%' stop-color='#3b82f6'/>
                <stop offset='50%' stop-color='#38bdf8'/>
                <stop offset='100%' stop-color='#22d3ee'/>
              </linearGradient>
              <linearGradient gradientUnits='userSpaceOnUse' id='sm-drw-s-m' x1='12' x2='28' y1='11' y2='30'>
                <stop offset='0%' stop-color='#ffffff'/>
                <stop offset='55%' stop-color='#bae6fd'/>
                <stop offset='100%' stop-color='#22d3ee'/>
              </linearGradient>
            </defs>
            <polygon fill='#070b14' points='9,2.5 34.5,2.5 37.5,5.5 37.5,31 31,37.5 5.5,37.5 2.5,34.5 2.5,9' stroke='url(#sm-drw-s-b)' stroke-width='1.6'/>
            <path d='M27 11.5 H15.5 L12 15 V17.8 L15 20 H25 L28 22.2 V25.5 L24.5 29 H13' stroke='url(#sm-drw-s-m)' stroke-linecap='square' stroke-linejoin='miter' stroke-width='2.8'/>
            <circle cx='27' cy='11.5' fill='#22d3ee' r='2.1'/>
            <circle cx='13' cy='29' fill='#38bdf8' r='2.1'/>
          </svg>
        </div>
        <span class='brand-title' style='font-size:17px;'>SIMONMURD</span>
      </div>
      <button aria-label='Tutup Menu' id='btn-close-drawer' style='background:none; border:none; font-size:22px; cursor:pointer; color:var(--text-main);' type='button'>&#215;</button>
    </div>
    
    <div class='drawer-body' id='drawer-body'>
      <form action='/search' class='drawer-search-form' method='get'>
        <input aria-label='Cari materi' class='drawer-search-input' id='drawer-search-input' name='q' placeholder='Cari VLAN, KKA, Absen...' type='search'/>
        <button class='drawer-search-btn' type='submit'>Cari</button>
      </form>

      <div id='drawer-nav-section' style='font-size:11px; font-weight:800; color:var(--text-muted); text-transform:uppercase; margin-bottom:10px; letter-spacing:0.5px;'>
        Menu Navigasi
      </div>
      <ul style='list-style:none; margin-bottom:20px;'>
        <li style='padding:6px 0;'>
          <button id='btn-drawer-portal' style='width:100%; text-align:left; background:rgba(37,99,235,0.12); border:1px solid rgba(56,189,248,0.3); color:var(--accent-blue); font-family:inherit; font-size:13px; font-weight:700; padding:9px 12px; border-radius:10px; cursor:pointer;' type='button'>🔒 Portal Siswa (SMKN 1 · LKPD · Mudita)</button>
        </li>
        <li style='padding:8px 0;'><a expr:href='data:blog.homepageUrl' style='font-weight:600;'>🏠 Beranda Utama</a></li>
        <li style='padding:8px 0;'><a href='https://www.simonmurd.com/search/label/Pemrograman%20Web%20XI' style='font-weight:600;'>💻 Koding &amp; Web XI</a></li>
        <li style='padding:8px 0;'><a href='https://www.simonmurd.com/search/label/Komputer%20dan%20Jaringan%20Dasar' style='font-weight:600;'>🌐 TJKT &amp; Jaringan Dasar</a></li>
        <li style='padding:8px 0;'><a href='https://www.simonmurd.com/search/label/KURIKULUM' style='font-weight:600;'>📚 Modul Kurikulum</a></li>
        <li style='padding:8px 0;'><a href='https://www.simonmurd.com/search/label/Absen' style='font-weight:600;'>📝 Presensi / Absen</a></li>
      </ul>

      <div style='font-size:11px; font-weight:800; color:var(--text-muted); text-transform:uppercase; margin-bottom:10px; letter-spacing:0.5px;'>
        Kurikulum TJKT
      </div>
      <div class='curriculum-accordion' style='margin-bottom:20px; border:1px solid var(--border-color); border-radius:12px; padding:4px 10px;'>
        <div class='curriculum-accordion-item'>
          <button class='accordion-header-btn' type='button'>
            <span>📘 Fase E (Kelas X)</span>
            <span class='accordion-icon'>&#9654;</span>
          </button>
          <div class='accordion-content-panel'>
            <ul class='curriculum-sublinks'>
              <li><a href='https://www.simonmurd.com/search/label/Dasar%20Dasar%20Kejuruan%20rev%202025'>Dasar Kejuruan Rev 2025</a></li>
              <li><a href='https://www.simonmurd.com/search/label/Komputer%20dan%20Jaringan%20Dasar'>Komputer &amp; Jaringan Dasar</a></li>
              <li><a href='https://www.simonmurd.com/search/label/Pemrograman%20Dasar'>Pemrograman Dasar</a></li>
            </ul>
          </div>
        </div>
        <div class='curriculum-accordion-item'>
          <button class='accordion-header-btn' type='button'>
            <span>📗 Fase F (Kelas XI)</span>
            <span class='accordion-icon'>&#9654;</span>
          </button>
          <div class='accordion-content-panel'>
            <ul class='curriculum-sublinks'>
              <li><a href='https://www.simonmurd.com/search/label/Perencanaan%20dan%20Pengalamatan%20Jaringan'>Perencanaan &amp; Pengalamatan</a></li>
              <li><a href='https://www.simonmurd.com/search/label/Administrasi%20Sistem%20Jaringan%20XI'>Administrasi Sistem Jaringan XI</a></li>
              <li><a href='https://www.simonmurd.com/search/label/Pemrograman%20Web%20XI'>Pemrograman Web XI</a></li>
            </ul>
          </div>
        </div>
        <div class='curriculum-accordion-item'>
          <button class='accordion-header-btn' type='button'>
            <span>📙 Fase F (Kelas XII)</span>
            <span class='accordion-icon'>&#9654;</span>
          </button>
          <div class='accordion-content-panel'>
            <ul class='curriculum-sublinks'>
              <li><a href='https://www.simonmurd.com/search/label/Konfigurasi%20Perangkat%20Jaringan'>Konfigurasi Perangkat Jaringan</a></li>
              <li><a href='https://www.simonmurd.com/search/label/Administrasi%20Insfrastruktur%20Jaringan%20XII'>Administrasi Infrastruktur XII</a></li>
              <li><a href='https://www.simonmurd.com/search/label/Cisco%20Packet%20Tracer'>Cisco Packet Tracer Lab</a></li>
            </ul>
          </div>
        </div>
      </div>

      <div style='font-size:11px; font-weight:800; color:var(--text-muted); text-transform:uppercase; margin-bottom:10px; letter-spacing:0.5px;'>
        Hubungi Guru
      </div>
      <div style='font-size:13px; color:var(--text-muted); line-height:1.6;'>
        📞 WhatsApp: +62 852 5254 2414<br/>
        ✉️ Email: simonmurdani@gmail.com
      </div>
    </div>
  </div>

  <!-- Quick Command Search Modal (Ctrl+K) -->
  <div aria-label='Pencarian Cepat Materi' aria-modal='true' class='sm-cmd-backdrop' id='sm-cmd-search-modal' role='dialog'>
    <div class='sm-cmd-dialog'>
      <form action='/search' class='sm-cmd-form' method='get'>
        <svg fill='none' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24'><circle cx='11' cy='11' r='8'/><path d='m21 21-4.3-4.3'/></svg>
        <input aria-label='Cari materi atau kegiatan' class='sm-cmd-input' id='sm-cmd-input' name='q' placeholder='Cari topik: VLAN, KKA, Docker, Subnetting, Absen...' type='search'/>
        <button class='sm-cmd-submit' type='submit'>Cari</button>
        <button class='sm-cmd-close' id='sm-cmd-close' type='button'>ESC</button>
      </form>
      <div class='sm-cmd-body'>
        <div class='sm-cmd-label'>Pintasan Topik Populer</div>
        <div class='sm-cmd-shortcuts'>
          <a class='sm-cmd-chip' href='https://www.simonmurd.com/search/label/Cisco%20Packet%20Tracer'>Cisco &amp; VLAN</a>
          <a class='sm-cmd-chip' href='https://www.simonmurd.com/search/label/Pemrograman%20Web%20XI'>Pemrograman &amp; KKA</a>
          <a class='sm-cmd-chip' href='https://www.simonmurd.com/search/label/Teknologi%20Jaringan%20Kabel%20dan%20Nirkabel'>Kabel &amp; Fiber Optic</a>
          <a class='sm-cmd-chip' href='https://www.simonmurd.com/search/label/Dasar%20Dasar%20Kejuruan%20rev%202025'>DDPK Kelas X</a>
          <a class='sm-cmd-chip' href='https://www.simonmurd.com/search/label/Administrasi%20Sistem%20Jaringan%20XI'>Linux Server ASJ</a>
          <a class='sm-cmd-chip' href='https://www.simonmurd.com/search/label/Absen'>Absensi Live</a>
          <a class='sm-cmd-chip' href='https://www.simonmurd.com/search/label/UKK'>Uji Kompetensi (UKK)</a>
        </div>
      </div>
    </div>
  </div>

  <!-- Pro 3-Column Site Footer -->
  <footer id='site-footer'>
    <div class='footer-grid'>
      <div>
        <div class='footer-brand-row'>
          <span class='footer-brand-title'><data:blog.title/></span>
        </div>
        <p class='footer-desc'>
          Portal pembelajaran Teknik Jaringan Komputer &amp; Telekomunikasi (TJKT) Kurikulum Merdeka bersama Simon Murdani Yusuf untuk siswa SMKN 1 Singkawang &amp; SMK Mudita.
        </p>
      </div>
      <div>
        <div class='footer-col-title'>Jalur Kurikulum</div>
        <ul class='footer-links'>
          <li><a href='https://www.simonmurd.com/search/label/Dasar%20Dasar%20Kejuruan%20rev%202025'>Fase E &#183; Kelas X TJKT</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Perencanaan%20dan%20Pengalamatan%20Jaringan'>Fase F &#183; Kelas XI TJKT</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Cisco%20Packet%20Tracer'>Fase F &#183; Kelas XII TJKT</a></li>
          <li><a href='https://www.simonmurd.com/search/label/KURIKULUM'>Modul &amp; Perangkat Ajar</a></li>
        </ul>
      </div>
      <div>
        <div class='footer-col-title'>Akses &amp; Kontak</div>
        <ul class='footer-links'>
          <li><a href='https://www.simonmurd.com/search/label/Absen'>Presensi &amp; Nilai Live</a></li>
          <li><button id='btn-footer-search' type='button'>Pencarian Cepat (Ctrl+K)</button></li>
          <li><a href='mailto:simonmurdani@gmail.com'>simonmurdani@gmail.com</a></li>
          <li><span>WhatsApp: +62 852 5254 2414</span></li>
        </ul>
      </div>
    </div>
    <div class='footer-bottom-bar'>
      <span>&#169; <data:blog.title/> &#183; Simon Murdani Yusuf</span>
      <span>SMKN 1 Singkawang &amp; SMK Mudita &#183; Network Ops Bento v4</span>
    </div>
  </footer>

  <!-- ========================================================
       MOBILE BOTTOM QUICK BAR
       ======================================================== -->
  <nav class='mobile-bottom-bar'>
    <a class='bottom-bar-link active' expr:href='data:blog.homepageUrl'>
      <svg fill='none' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24'><path d='m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/><polyline points='9 22 9 12 15 12 15 22'/></svg>
      <span>Beranda</span>
    </a>
    <a class='bottom-bar-link' href='https://www.simonmurd.com/search/label/KURIKULUM'>
      <svg fill='none' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24'><path d='M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z'/><path d='M6 6h10'/><path d='M6 10h10'/></svg>
      <span>Materi</span>
    </a>
    <button class='bottom-bar-link' id='btn-bottom-portal' type='button'>
      <svg fill='none' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24'><rect height='11' rx='2' ry='2' width='18' x='3' y='11'/><path d='M7 11V7a5 5 0 0 1 10 0v4'/></svg>
      <span>Portal</span>
    </button>
    <button class='bottom-bar-link' id='btn-bottom-menu' type='button'>
      <svg fill='none' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' viewBox='0 0 24 24'><line x1='3' x2='21' y1='12' y2='12'/><line x1='3' x2='21' y1='6' y2='6'/><line x1='3' x2='21' y1='18' y2='18'/></svg>
      <span>Cari &amp; Menu</span>
    </button>
  </nav>

  <!-- ========================================================
       MODERN LIGHTWEIGHT SCRIPT (ZERO JQUERY, ULTRA FAST)
       ======================================================== -->
  <script type='text/javascript'>
  //<![CDATA[
  (function() {
    try {
      var savedTheme = localStorage.getItem('simonmurd_theme');
      document.documentElement.setAttribute('data-theme', savedTheme === 'light' ? 'light' : 'dark');
    } catch (e) {}
  })();

  document.addEventListener('DOMContentLoaded', function() {
    // Theme Switcher (Network Ops Dark-First Default)
    function toggleSiteTheme() {
      var root = document.documentElement;
      var current = root.getAttribute('data-theme');
      var isCurrentlyDark = current !== 'light';
      var nextTheme = isCurrentlyDark ? 'light' : 'dark';
      root.setAttribute('data-theme', nextTheme);
      try {
        localStorage.setItem('simonmurd_theme', nextTheme);
      } catch (e) {}
    }

    var btnThemeDesktop = document.getElementById('btn-theme-toggle');
    var btnThemeMobile = document.getElementById('btn-theme-toggle-mobile');
    if (btnThemeDesktop) btnThemeDesktop.addEventListener('click', toggleSiteTheme);
    if (btnThemeMobile) btnThemeMobile.addEventListener('click', toggleSiteTheme);

    // Accordion Interaction
    var accordionHeaders = document.querySelectorAll('.accordion-header-btn');
    accordionHeaders.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var item = btn.parentElement;
        if (item) item.classList.toggle('active');
      });
    });

    // Mobile Drawer Interaction
    var drawer = document.getElementById('mobile-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    var btnOpen = document.getElementById('btn-open-drawer');
    var btnMobilePortal = document.getElementById('btn-mobile-portal');
    var btnClose = document.getElementById('btn-close-drawer');
    var btnBottomMenu = document.getElementById('btn-bottom-menu');
    var btnBottomPortal = document.getElementById('btn-bottom-portal');

    var drawerBody = document.getElementById('drawer-body');
    var drawerSearch = document.getElementById('drawer-search-input');
    var drawerNav = document.getElementById('drawer-nav-section');
    var btnDrawerPortal = document.getElementById('btn-drawer-portal');
    var singlePortalCard = document.getElementById('portal-siswa-card');

    function openDrawer(mode) {
      if (drawer && backdrop) {
        drawer.classList.add('open');
        backdrop.classList.add('open');
        document.body.style.overflow = 'hidden';
        if (mode === 'search' && drawerSearch) {
          if (drawerBody) drawerBody.scrollTop = 0;
          setTimeout(function() { drawerSearch.focus(); }, 220);
        } else if (mode === 'menu' && drawerNav && drawerBody) {
          drawerBody.scrollTop = Math.max(0, drawerNav.offsetTop - 12);
        }
      }
    }

    function closeDrawer() {
      if (drawer && backdrop) {
        drawer.classList.remove('open');
        backdrop.classList.remove('open');
        document.body.style.overflow = '';
      }
    }

    function scrollToSinglePortal() {
      closeDrawer();
      if (singlePortalCard) {
        singlePortalCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        singlePortalCard.classList.remove('portal-focus-pulse');
        void singlePortalCard.offsetWidth;
        singlePortalCard.classList.add('portal-focus-pulse');
        setTimeout(function() {
          singlePortalCard.classList.remove('portal-focus-pulse');
        }, 1400);
      }
    }

    if (btnOpen) btnOpen.addEventListener('click', function() { openDrawer('search'); });
    if (btnMobilePortal) btnMobilePortal.addEventListener('click', scrollToSinglePortal);
    if (btnClose) btnClose.addEventListener('click', closeDrawer);
    if (btnBottomMenu) btnBottomMenu.addEventListener('click', function() { openDrawer('search'); });
    if (btnBottomPortal) btnBottomPortal.addEventListener('click', scrollToSinglePortal);
    if (btnDrawerPortal) btnDrawerPortal.addEventListener('click', scrollToSinglePortal);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    // 3-Tab Portal Siswa Switcher
    var portalWidgets = document.querySelectorAll('.portal-tab-widget');
    portalWidgets.forEach(function(widget) {
      var tabBtns = widget.querySelectorAll('.portal-tab-btn');
      var tabPanels = widget.querySelectorAll('.portal-tab-panel');
      tabBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
          var targetId = btn.getAttribute('data-portal-tab');
          tabBtns.forEach(function(b) {
            b.classList.toggle('active', b.getAttribute('data-portal-tab') === targetId);
          });
          tabPanels.forEach(function(panel) {
            panel.classList.toggle('active', panel.getAttribute('data-portal-panel') === targetId);
          });
        });
      });
    });

    // Enhance <pre> code blocks with sleek terminal header + copy button
    var preBlocks = document.querySelectorAll('.post-body pre');
    preBlocks.forEach(function(pre) {
      if (pre.parentElement && pre.parentElement.classList.contains('code-frame')) return;
      var wrapper = document.createElement('div');
      wrapper.className = 'code-frame';
      var bar = document.createElement('div');
      bar.className = 'code-frame-bar';
      var label = document.createElement('span');
      label.textContent = 'Terminal / CLI';
      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'code-copy-btn';
      copyBtn.textContent = 'Salin Kode';
      copyBtn.addEventListener('click', function() {
        var text = pre.innerText || pre.textContent || '';
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).then(function() {
            copyBtn.textContent = 'Tersalin';
            setTimeout(function() { copyBtn.textContent = 'Salin Kode'; }, 1800);
          });
        }
      });
      bar.appendChild(label);
      bar.appendChild(copyBtn);
      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.appendChild(bar);
      wrapper.appendChild(pre);
    });

    // Wrap standard .post-body HTML tables for responsive scrolling
    document.querySelectorAll('.post-body table:not(.gs-table)').forEach(function(tbl) {
      if (tbl.parentElement && tbl.parentElement.classList.contains('gs-post-table-wrap')) return;
      var wrap = document.createElement('div');
      wrap.className = 'gs-post-table-wrap';
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });

    // Opsi B: Upgrade Google Sheets iframes inside .post-body into Native Futuristic Data Deck
    function toGoogleSheetCsvUrl(rawSrc) {
      try {
        var baseHref = (typeof window !== 'undefined' && window.location) ? window.location.href : 'https://docs.google.com';
        var u = new URL(String(rawSrc || '').replace(/&amp;/g, '&'), baseHref);
        if (u.pathname.indexOf('/pubhtml') !== -1 || u.pathname.indexOf('/pub') !== -1) {
          u.pathname = u.pathname.replace('/pubhtml', '/pub');
          u.searchParams.set('output', 'csv');
          u.searchParams.delete('widget');
          u.searchParams.delete('headers');
          u.searchParams.delete('chrome');
          return u.toString();
        }
        var m = u.pathname.match(/\\/spreadsheets\\/d\\/([a-zA-Z0-9_-]+)/);
        if (m && m[1]) {
          var gid = u.searchParams.get('gid');
          return 'https://docs.google.com/spreadsheets/d/' + m[1] + '/gviz/tq?tqx=out:csv' + (gid ? '&gid=' + encodeURIComponent(gid) : '');
        }
      } catch (e) {}
      return null;
    }

    function parseCsvText(text) {
      var rows = [];
      var curRow = [];
      var curVal = '';
      var inQuotes = false;
      var clean = String(text || '').replace(/^\\uFEFF/, '');
      for (var i = 0; i < clean.length; i++) {
        var ch = clean.charAt(i);
        var next = clean.charAt(i + 1);
        if (inQuotes) {
          if (ch === '"' && next === '"') {
            curVal += '"';
            i++;
          } else if (ch === '"') {
            inQuotes = false;
          } else {
            curVal += ch;
          }
        } else {
          if (ch === '"') {
            inQuotes = true;
          } else if (ch === ',') {
            curRow.push(curVal);
            curVal = '';
          } else if (ch === '\\r' && next === '\\n') {
            curRow.push(curVal);
            rows.push(curRow);
            curRow = [];
            curVal = '';
            i++;
          } else if (ch === '\\n' || ch === '\\r') {
            curRow.push(curVal);
            rows.push(curRow);
            curRow = [];
            curVal = '';
          } else {
            curVal += ch;
          }
        }
      }
      if (curVal.length > 0 || curRow.length > 0) {
        curRow.push(curVal);
        rows.push(curRow);
      }
      return rows;
    }

    function cleanCellVal(val) {
      var s = String(val || '').replace(/\\s+/g, ' ').trim();
      if (/^#(REF|N\\/A|VALUE|DIV\\/0|NAME)[!?]?$/i.test(s)) return '\\u2013';
      return s;
    }

    function parseSchoolSheet(csvText, fallbackLabel, origSrc) {
      var raw = parseCsvText(csvText);
      if (!raw || raw.length < 3) return null;

      var hIdx = -1;
      var limit = Math.min(raw.length, 40);
      for (var r = 0; r < limit; r++) {
        var c0 = String(raw[r][0] || '').trim().toLowerCase();
        var c1 = String(raw[r][1] || '').trim().toLowerCase();
        if (c0 === 'no' && c1.indexOf('nama') !== -1) {
          hIdx = r;
          break;
        }
      }
      if (hIdx === -1) {
        for (var r2 = 0; r2 < limit; r2++) {
          var filled = raw[r2].filter(function(c) { return String(c || '').trim() !== ''; });
          if (filled.length >= 2) {
            hIdx = r2;
            break;
          }
        }
      }
      if (hIdx === -1) return null;

      var detectedTitle = '';
      var tahun = '';
      var kelas = '';
      var mapel = '';
      var updatedAt = 'Live Google Sheets';

      for (var m = 0; m < hIdx; m++) {
        var lineText = raw[m].map(function(c) { return String(c || '').trim(); }).filter(Boolean).join(' ');
        if (!lineText) continue;
        if (/daftar\\s+nilai/i.test(lineText)) detectedTitle = 'Daftar Nilai';
        else if (/daftar\\s+hadir|absensi/i.test(lineText)) detectedTitle = 'Absensi Online';
        if (/tahun\\s+ajaran/i.test(lineText)) {
          var taM = lineText.match(/tahun\\s+ajaran\\s*:?\\s*([0-9/\\s-]+)/i);
          if (taM) tahun = 'TA ' + taM[1].trim();
        }
        for (var mc = 0; mc < raw[m].length; mc++) {
          var cell = String(raw[m][mc] || '').trim();
          if (!cell) continue;
          if (/^kelas\\s*:/i.test(cell)) kelas = cell.replace(/^kelas\\s*:\\s*/i, '').trim();
          else if (/^mata\\s+pelajaran\\s*:/i.test(cell)) mapel = cell.replace(/^mata\\s+pelajaran\\s*:\\s*/i, '').trim();
          else if (/^update\\b/i.test(cell)) updatedAt = cell;
        }
      }

      var tabLabel = detectedTitle
        ? (detectedTitle + (kelas ? ' ' + kelas : ''))
        : fallbackLabel;
      if (tabLabel.length > 26 && detectedTitle) tabLabel = detectedTitle;

      var subParts = [];
      if (kelas) subParts.push('Kelas ' + kelas);
      if (mapel) subParts.push(mapel);
      if (tahun) subParts.push(tahun);
      var subtitle = subParts.length ? subParts.join(' \\u00b7 ') : 'Sinkronisasi langsung Google Sheets';

      var rowBelow = raw[hIdx + 1] || [];
      var hasSubHeader = (hIdx + 1 < raw.length) &&
        String(rowBelow[0] || '').trim() === '' &&
        String(rowBelow[1] || '').trim() === '';
      var dataStart = hasSubHeader ? hIdx + 2 : hIdx + 1;

      var studentRowsRaw = [];
      for (var d = dataStart; d < raw.length; d++) {
        var nameCell = String(raw[d][1] || '').trim();
        if (!nameCell) continue;
        if (/^(nip\\.|singkawang,|guru\\s+mata\\s+pelajaran)/i.test(nameCell)) continue;
        studentRowsRaw.push(raw[d]);
      }
      if (!studentRowsRaw.length) return null;

      var maxCols = 0;
      [raw[hIdx], hasSubHeader ? rowBelow : []].concat(studentRowsRaw).forEach(function(arr) {
        if (arr.length > maxCols) maxCols = arr.length;
      });

      var keptCols = [];
      for (var c = 0; c < maxCols; c++) {
        if (c >= 2) {
          var anyData = false;
          for (var sr = 0; sr < studentRowsRaw.length; sr++) {
            if (cleanCellVal(studentRowsRaw[sr][c]) !== '') {
              anyData = true;
              break;
            }
          }
          if (!anyData) continue;
        }
        var topH = String(raw[hIdx][c] || '').trim();
        var subH = hasSubHeader ? String(rowBelow[c] || '').trim() : '';
        var colLabel = '';
        if (c === 0) colLabel = 'No';
        else if (c === 1) colLabel = 'Nama Siswa';
        else if (/^\\d{1,2}$/.test(topH) && /^\\d{1,2}$/.test(subH)) colLabel = subH + '/' + topH;
        else colLabel = subH || topH || ('Kol ' + (c + 1));

        var isSummary = /^(sts|pas|pts|uas|sumatif|na|nilai|raport|h|s|i|a|total|akhir)$/i.test(colLabel) ||
          /^(sts|pas|pts|uas|sumatif|na|nilai|raport|h|s|i|a|total)$/i.test(subH || topH);

        keptCols.push({ index: c, label: colLabel, isSummary: isSummary });
      }

      var rows = studentRowsRaw.map(function(rArr, idx) {
        return keptCols.map(function(col, ci) {
          var v = cleanCellVal(rArr[col.index]);
          if (ci === 0 && !v) return String(idx + 1);
          return v;
        });
      });

      return {
        label: tabLabel,
        subtitle: subtitle,
        updatedAt: updatedAt,
        sheetUrl: origSrc,
        headers: keptCols.map(function(col) { return { label: col.label, isSummary: col.isSummary }; }),
        rows: rows
      };
    }

    function hasMeaningfulGapBetween(elA, elB) {
      try {
        var range = document.createRange();
        range.setStartAfter(elA);
        range.setEndBefore(elB);
        var textBetween = range.toString().replace(/[\\s\\u00a0]+/g, '');
        if (textBetween.length > 0) return true;
        var frag = range.cloneContents();
        if (frag.querySelector('img,table,h1,h2,h3,h4,h5,h6,ul,ol,pre,blockquote,video,a')) return true;
        return false;
      } catch (e) {
        return false;
      }
    }

    function upgradePostGoogleSheets() {
      var bodies = document.querySelectorAll('.post-body');
      bodies.forEach(function(bodyEl) {
        var iframes = Array.prototype.slice.call(
          bodyEl.querySelectorAll('iframe[src*="docs.google.com/spreadsheets"]')
        );
        if (!iframes.length) return;

        var groups = [];
        var currentGroup = [iframes[0]];
        for (var i = 1; i < iframes.length; i++) {
          if (!hasMeaningfulGapBetween(iframes[i - 1], iframes[i])) {
            currentGroup.push(iframes[i]);
          } else {
            groups.push(currentGroup);
            currentGroup = [iframes[i]];
          }
        }
        groups.push(currentGroup);

        groups.forEach(function(group) {
          var anchor = group[0];
          var deck = document.createElement('section');
          deck.className = 'gs-deck';
          deck.innerHTML = '<div class="gs-loading">Menyinkronkan data Google Sheets ke tampilan tabel native...</div>';

          anchor.parentNode.insertBefore(deck, anchor);
          group.forEach(function(ifr) {
            ifr.style.display = 'none';
          });

          Promise.all(group.map(function(ifr, idx) {
            var origSrc = ifr.getAttribute('src') || '';
            var csvUrl = toGoogleSheetCsvUrl(origSrc);
            var fallbackLabel = ifr.getAttribute('title') || ('Lembar ' + (idx + 1));
            if (!csvUrl) return Promise.resolve(null);
            return fetch(csvUrl)
              .then(function(res) {
                if (!res.ok) throw new Error('HTTP ' + res.status);
                return res.text();
              })
              .then(function(txt) {
                return parseSchoolSheet(txt, fallbackLabel, origSrc);
              })
              .catch(function() {
                return null;
              });
          })).then(function(results) {
            var tabs = results.filter(Boolean);
            if (!tabs.length) {
              deck.innerHTML = '';
              var header = document.createElement('div');
              header.className = 'gs-header';
              header.innerHTML = '<div class="gs-title-wrap"><div><div class="gs-title">Google Sheets Embed</div><div class="gs-subtitle">Menampilkan pratinjau langsung dokumen</div></div></div>';
              deck.appendChild(header);
              group.forEach(function(ifr) {
                ifr.style.display = 'block';
                ifr.className = 'gs-iframe-fallback';
                deck.appendChild(ifr);
              });
              return;
            }
            group.forEach(function(ifr) {
              if (ifr.parentNode) ifr.parentNode.removeChild(ifr);
            });
            renderDeck(deck, tabs);
          });
        });
      });
    }

    function renderDeck(container, tabs) {
      var state = { activeIdx: 0, query: '', summaryOnly: false };

      function computeAvg(tab, rows) {
        var lastCol = tab.headers.length - 1;
        var sum = 0;
        var cnt = 0;
        rows.forEach(function(r) {
          var v = parseFloat(r[lastCol]);
          if (!isNaN(v)) { sum += v; cnt++; }
        });
        return cnt ? String(Math.round(sum / cnt)) : '\\u2013';
      }

      function createCellNode(val, isSum) {
        var td = document.createElement('td');
        if (isSum) td.className = 'gs-col-sum';
        var t = String(val || '').trim();
        if (t === '\\u2713' || t === 'H') {
          var spOk = document.createElement('span');
          spOk.className = 'gs-chip gs-chip-ok';
          spOk.textContent = t;
          td.appendChild(spOk);
        } else if (t === 'S') {
          var spS = document.createElement('span');
          spS.className = 'gs-chip gs-chip-s';
          spS.textContent = 'S';
          td.appendChild(spS);
        } else if (t === 'I') {
          var spI = document.createElement('span');
          spI.className = 'gs-chip gs-chip-i';
          spI.textContent = 'I';
          td.appendChild(spI);
        } else if (t === 'A') {
          var spA = document.createElement('span');
          spA.className = 'gs-chip gs-chip-a';
          spA.textContent = 'A';
          td.appendChild(spA);
        } else if (t === '0' && !isSum) {
          var spZ = document.createElement('span');
          spZ.className = 'gs-chip-zero';
          spZ.textContent = '0';
          td.appendChild(spZ);
        } else if (isSum) {
          var num = parseFloat(t);
          var spN = document.createElement('span');
          spN.className = (!isNaN(num) && num >= 75) ? 'gs-num-hi' : '';
          spN.textContent = t || '\\u2013';
          td.appendChild(spN);
        } else {
          td.textContent = t || '\\u2013';
        }
        return td;
      }

      function draw() {
        var tab = tabs[state.activeIdx] || tabs[0];
        var q = state.query.trim().toLowerCase();
        var filtered = q
          ? tab.rows.filter(function(r) { return String(r[1] || '').toLowerCase().indexOf(q) !== -1; })
          : tab.rows;
        var visibleCols = [];
        tab.headers.forEach(function(h, idx) {
          if (!state.summaryOnly || idx < 2 || h.isSummary) {
            visibleCols.push({ header: h, idx: idx });
          }
        });
        var lastHeader = tab.headers[tab.headers.length - 1];
        var lastLabel = lastHeader ? lastHeader.label : 'Akhir';
        var avg = computeAvg(tab, filtered);

        container.innerHTML = '';

        // 1. Header + Tab Switcher
        var hdr = document.createElement('div');
        hdr.className = 'gs-header';

        var titleWrap = document.createElement('div');
        titleWrap.className = 'gs-title-wrap';
        titleWrap.innerHTML =
          '<div class="gs-icon-box" aria-hidden="true">' +
            '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
              '<path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/>' +
            '</svg>' +
          '</div>' +
          '<div>' +
            '<div class="gs-title">Data Live Google Sheets</div>' +
            '<div class="gs-subtitle"></div>' +
          '</div>';
        titleWrap.querySelector('.gs-subtitle').textContent = tab.subtitle;
        hdr.appendChild(titleWrap);

        if (tabs.length > 1) {
          var tabBox = document.createElement('div');
          tabBox.className = 'gs-tabs';
          tabs.forEach(function(tItem, idx) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'gs-tab-btn' + (idx === state.activeIdx ? ' active' : '');
            btn.textContent = tItem.label;
            btn.addEventListener('click', function() {
              state.activeIdx = idx;
              state.query = '';
              draw();
            });
            tabBox.appendChild(btn);
          });
          hdr.appendChild(tabBox);
        }
        container.appendChild(hdr);

        // 2. Toolbar (KPIs + Search + Summary Toggle + Original Sheet)
        var bar = document.createElement('div');
        bar.className = 'gs-toolbar';

        var kpis = document.createElement('div');
        kpis.className = 'gs-kpis';

        var kpiStudents = document.createElement('span');
        kpiStudents.className = 'gs-kpi';
        kpiStudents.innerHTML = '<span>Siswa:</span> <strong>' + filtered.length + '/' + tab.rows.length + '</strong>';
        kpis.appendChild(kpiStudents);

        var kpiAvg = document.createElement('span');
        kpiAvg.className = 'gs-kpi';
        kpiAvg.innerHTML = '<span>Rata-rata ' + lastLabel + ':</span> <strong class="gs-kpi-accent">' + avg + '</strong>';
        kpis.appendChild(kpiAvg);

        var kpiTime = document.createElement('span');
        kpiTime.className = 'gs-kpi';
        kpiTime.textContent = tab.updatedAt;
        kpis.appendChild(kpiTime);

        bar.appendChild(kpis);

        var ctrls = document.createElement('div');
        ctrls.className = 'gs-controls';

        var searchWrap = document.createElement('div');
        searchWrap.className = 'gs-search-wrap';
        searchWrap.innerHTML =
          '<svg class="gs-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
            '<circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path>' +
          '</svg>';
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'gs-search';
        inp.placeholder = 'Cari nama siswa...';
        inp.value = state.query;
        inp.addEventListener('input', function(e) {
          state.query = e.target.value;
          updateTableBodyOnly();
        });
        searchWrap.appendChild(inp);
        ctrls.appendChild(searchWrap);

        var hasSumCols = tab.headers.some(function(h) { return h.isSummary; });
        if (hasSumCols) {
          var togBtn = document.createElement('button');
          togBtn.type = 'button';
          togBtn.className = 'gs-toggle-btn' + (state.summaryOnly ? ' active' : '');
          togBtn.textContent = state.summaryOnly ? 'Tampilkan Semua' : 'Ringkasan Akhir';
          togBtn.addEventListener('click', function() {
            state.summaryOnly = !state.summaryOnly;
            draw();
          });
          ctrls.appendChild(togBtn);
        }

        var extLink = document.createElement('a');
        extLink.href = tab.sheetUrl;
        extLink.target = '_blank';
        extLink.rel = 'noopener noreferrer';
        extLink.className = 'gs-link-btn';
        extLink.textContent = 'Sheet Asli \\u2197';
        ctrls.appendChild(extLink);

        bar.appendChild(ctrls);
        container.appendChild(bar);

        // 3. Scrollable Table Container with Sticky Header & Columns
        var tWrap = document.createElement('div');
        tWrap.className = 'gs-table-wrap';
        var table = document.createElement('table');
        table.className = 'gs-table';

        var thead = document.createElement('thead');
        var hTr = document.createElement('tr');
        visibleCols.forEach(function(col) {
          var th = document.createElement('th');
          if (col.idx === 0) th.className = 'gs-col-no';
          else if (col.idx === 1) th.className = 'gs-col-name';
          else if (col.header.isSummary) th.className = 'gs-col-sum';
          th.textContent = col.header.label;
          hTr.appendChild(th);
        });
        thead.appendChild(hTr);
        table.appendChild(thead);

        var tbody = document.createElement('tbody');
        table.appendChild(tbody);
        tWrap.appendChild(table);

        var emptyBox = document.createElement('div');
        emptyBox.className = 'gs-empty';
        emptyBox.style.display = 'none';
        tWrap.appendChild(emptyBox);

        container.appendChild(tWrap);

        // 4. Footer Legend + Quick Scroll Buttons
        var ftr = document.createElement('div');
        ftr.className = 'gs-footer';

        var ftrHint = document.createElement('span');
        ftrHint.className = 'gs-footer-hint';
        var hintTxt = document.createElement('span');
        hintTxt.textContent = 'Ketuk baris siswa untuk rincian lengkap \\u00b7 Geser tabel untuk kolom lain';
        ftrHint.appendChild(hintTxt);

        var btnJumpEnd = document.createElement('button');
        btnJumpEnd.type = 'button';
        btnJumpEnd.className = 'gs-jump-btn';
        btnJumpEnd.textContent = 'Ke Kolom Akhir \\u2192';
        btnJumpEnd.addEventListener('click', function() {
          if (tWrap.scrollLeft + tWrap.clientWidth >= tWrap.scrollWidth - 8) {
            tWrap.scrollTo({ left: 0, behavior: 'smooth' });
            btnJumpEnd.textContent = 'Ke Kolom Akhir \\u2192';
          } else {
            tWrap.scrollTo({ left: tWrap.scrollWidth, behavior: 'smooth' });
            btnJumpEnd.textContent = '\\u2190 Ke Awal';
          }
        });
        ftrHint.appendChild(btnJumpEnd);

        var ftrLegend = document.createElement('span');
        ftrLegend.innerHTML = 'Keterangan: <strong style="color:#059669">\\u2713 / H</strong> Hadir &nbsp; <strong style="color:#d97706">S</strong> Sakit &nbsp; <strong style="color:#0284c7">I</strong> Izin &nbsp; <strong style="color:#e11d48">A</strong> Alpha';

        ftr.appendChild(ftrHint);
        ftr.appendChild(ftrLegend);
        container.appendChild(ftr);

        function createDetailBadge(val, isSum) {
          var t = String(val || '').trim();
          var sp = document.createElement('span');
          if (t === '\\u2713' || t === 'H') {
            sp.className = 'gs-chip gs-chip-ok';
            sp.textContent = t;
          } else if (t === 'S') {
            sp.className = 'gs-chip gs-chip-s';
            sp.textContent = 'S';
          } else if (t === 'I') {
            sp.className = 'gs-chip gs-chip-i';
            sp.textContent = 'I';
          } else if (t === 'A') {
            sp.className = 'gs-chip gs-chip-a';
            sp.textContent = 'A';
          } else if (t === '0' && !isSum) {
            sp.className = 'gs-chip-zero';
            sp.textContent = '0';
          } else if (isSum) {
            var num = parseFloat(t);
            sp.className = (!isNaN(num) && num >= 75) ? 'gs-num-hi' : '';
            sp.textContent = t || '\\u2013';
          } else {
            sp.textContent = t || '\\u2013';
          }
          return sp;
        }

        function openStudentDetailModal(row) {
          var backdrop = document.getElementById('gs-student-detail-backdrop');
          if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'gs-student-detail-backdrop';
            backdrop.className = 'gs-detail-backdrop';
            backdrop.setAttribute('role', 'dialog');
            backdrop.setAttribute('aria-modal', 'true');
            backdrop.addEventListener('click', function(e) {
              if (e.target === backdrop) backdrop.classList.remove('is-open');
            });
            document.addEventListener('keydown', function(e) {
              if ((e.key || '').toLowerCase() === 'escape' && backdrop.classList.contains('is-open')) {
                backdrop.classList.remove('is-open');
              }
            });
            document.body.appendChild(backdrop);
          }

          backdrop.innerHTML = '';
          var card = document.createElement('div');
          card.className = 'gs-detail-card';

          var head = document.createElement('div');
          head.className = 'gs-detail-head';

          var ident = document.createElement('div');
          ident.className = 'gs-detail-identity';
          var noBox = document.createElement('div');
          noBox.className = 'gs-detail-no';
          noBox.textContent = row[0] || '#';

          var nameWrap = document.createElement('div');
          nameWrap.style.minWidth = '0';
          var nameEl = document.createElement('div');
          nameEl.className = 'gs-detail-name';
          nameEl.textContent = row[1] || 'Siswa';
          var subEl = document.createElement('div');
          subEl.className = 'gs-detail-sub';
          subEl.textContent = tab.label + ' \\u00b7 ' + tab.subtitle;
          nameWrap.appendChild(nameEl);
          nameWrap.appendChild(subEl);

          ident.appendChild(noBox);
          ident.appendChild(nameWrap);

          var closeBtn = document.createElement('button');
          closeBtn.type = 'button';
          closeBtn.className = 'gs-detail-close';
          closeBtn.setAttribute('aria-label', 'Tutup rincian siswa');
          closeBtn.textContent = '\\u2715';
          closeBtn.addEventListener('click', function() {
            backdrop.classList.remove('is-open');
          });

          head.appendChild(ident);
          head.appendChild(closeBtn);
          card.appendChild(head);

          var body = document.createElement('div');
          body.className = 'gs-detail-body';

          var sumCols = [];
          var detailCols = [];
          tab.headers.forEach(function(h, idx) {
            if (idx < 2) return;
            if (h.isSummary) sumCols.push({ header: h, idx: idx });
            else detailCols.push({ header: h, idx: idx });
          });

          if (sumCols.length) {
            var sumLbl = document.createElement('div');
            sumLbl.className = 'gs-detail-sec-label';
            sumLbl.textContent = 'Ringkasan Akhir';
            body.appendChild(sumLbl);

            var sumGrid = document.createElement('div');
            sumGrid.className = 'gs-detail-sum-grid';
            sumCols.forEach(function(sc) {
              var box = document.createElement('div');
              box.className = 'gs-detail-sum-box';
              var lbl = document.createElement('div');
              lbl.className = 'gs-detail-sum-lbl';
              lbl.textContent = sc.header.label;
              var val = document.createElement('div');
              val.className = 'gs-detail-sum-val';
              val.textContent = String(row[sc.idx] || '').trim() || '\\u2013';
              box.appendChild(lbl);
              box.appendChild(val);
              sumGrid.appendChild(box);
            });
            body.appendChild(sumGrid);
          }

          if (detailCols.length) {
            var detLbl = document.createElement('div');
            detLbl.className = 'gs-detail-sec-label';
            detLbl.textContent = 'Rincian Per Pertemuan / Tugas (' + detailCols.length + ' kolom)';
            body.appendChild(detLbl);

            var itemsGrid = document.createElement('div');
            itemsGrid.className = 'gs-detail-items-grid';
            detailCols.forEach(function(dc) {
              var item = document.createElement('div');
              item.className = 'gs-detail-item';
              var lbl = document.createElement('div');
              lbl.className = 'gs-detail-item-lbl';
              lbl.textContent = dc.header.label;
              item.appendChild(lbl);
              item.appendChild(createDetailBadge(row[dc.idx], false));
              itemsGrid.appendChild(item);
            });
            body.appendChild(itemsGrid);
          }

          card.appendChild(body);
          backdrop.appendChild(card);
          backdrop.classList.add('is-open');
        }

        function updateTableBodyOnly() {
          var qNow = state.query.trim().toLowerCase();
          var rowsNow = qNow
            ? tab.rows.filter(function(r) { return String(r[1] || '').toLowerCase().indexOf(qNow) !== -1; })
            : tab.rows;
          kpiStudents.innerHTML = '<span>Siswa:</span> <strong>' + rowsNow.length + '/' + tab.rows.length + '</strong>';
          kpiAvg.innerHTML = '<span>Rata-rata ' + lastLabel + ':</span> <strong class="gs-kpi-accent">' + computeAvg(tab, rowsNow) + '</strong>';

          tbody.innerHTML = '';
          if (!rowsNow.length) {
            emptyBox.style.display = 'block';
            emptyBox.textContent = 'Tidak ada siswa bernama "' + state.query + '" di tab ini.';
            return;
          }
          emptyBox.style.display = 'none';

          rowsNow.forEach(function(row) {
            var tr = document.createElement('tr');
            tr.className = 'gs-row-clickable';
            tr.title = 'Ketuk untuk melihat rincian lengkap ' + (row[1] || '');
            tr.addEventListener('click', function() {
              openStudentDetailModal(row);
            });
            visibleCols.forEach(function(col) {
              if (col.idx === 0) {
                var td0 = document.createElement('td');
                td0.className = 'gs-col-no';
                td0.textContent = row[0] || '';
                tr.appendChild(td0);
              } else if (col.idx === 1) {
                var td1 = document.createElement('td');
                td1.className = 'gs-col-name';
                td1.title = row[1] || '';
                td1.textContent = row[1] || '';
                tr.appendChild(td1);
              } else {
                tr.appendChild(createCellNode(row[col.idx], col.header.isSummary));
              }
            });
            tbody.appendChild(tr);
          });
        }

        updateTableBodyOnly();
      }

      draw();
    }

    var SM_COVER_SPECS = ${getBloggerCoverSpecsJson()};

    function buildTopicSvg(titleText, bodyText, labelText) {
      var titleStr = String(titleText || '');
      var bodyStr = String(bodyText || '');
      var labelStr = String(labelText || '');
      var combined = titleStr + ' ' + bodyStr + ' ' + labelStr;

      function escSvg(s) {
        return String(s || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
      }

      function covColor(k) {
        if (k === 'cyan') return 'var(--cov-cyan)';
        if (k === 'emerald') return 'var(--cov-emerald)';
        if (k === 'amber') return 'var(--cov-amber)';
        if (k === 'rose') return 'var(--cov-rose)';
        if (k === 'violet') return 'var(--cov-violet)';
        if (k === 'teal') return 'var(--cov-teal)';
        return 'var(--cov-blue)';
      }

      function renderBp(bp) {
        var c1 = covColor(bp.a1);
        var c2 = covColor(bp.a2);
        var cardFill = 'var(--cov-card)';
        var muted = 'var(--cov-muted)';
        var grid = 'var(--cov-grid)';

        var studioBackdrop =
          '<circle cx="210" cy="54" r="54" fill="' + c1 + '" fill-opacity="0.045"/>' +
          '<circle cx="210" cy="54" r="30" fill="' + c2 + '" fill-opacity="0.05"/>' +
          '<path d="M140 16 V21 M280 16 V21 M140 93 V98 M280 93 V98" stroke="' + grid + '" stroke-width="0.9"/>' +
          '<circle cx="22" cy="54" r="1.1" fill="' + grid + '"/><circle cx="398" cy="54" r="1.1" fill="' + grid + '"/>';
        var hud =
          '<path d="M10 18 V9 H22 M410 18 V9 H398 M10 92 V101 H22 M410 92 V101 H398" stroke="' + grid + '" stroke-width="1.2"/>' +
          '<text x="26" y="16" fill="' + muted + '" font-size="7.5" font-family="Fira Code, monospace" letter-spacing="0.06em">' + escSvg(bp.hudTag) + '</text>' +
          '<circle class="sm-cov-pulse" cx="392" cy="13" r="2.2" fill="' + c2 + '" fill-opacity="0.9"/>';
        var foot = '<text x="210" y="109" text-anchor="middle" fill="' + muted + '" font-size="9" font-family="Fira Code, monospace">' + escSvg(bp.footer) + '</text>';
        var b = '';

        if (bp.arch === 'orbital-core') {
          b =
            '<ellipse cx="210" cy="54" rx="112" ry="28" stroke="' + grid + '" stroke-width="1" stroke-dasharray="4 4"/>' +
            '<ellipse cx="210" cy="54" rx="76" ry="21" transform="rotate(-9 210 54)" stroke="' + c1 + '" stroke-opacity="0.45" stroke-width="1.2"/>' +
            '<circle cx="210" cy="54" r="33" stroke="' + c2 + '" stroke-opacity="0.28" stroke-width="1"/>' +
            '<line x1="108" y1="54" x2="162" y2="54" stroke="' + c1 + '" stroke-opacity="0.6" stroke-width="1.2"/>' +
            '<line x1="258" y1="54" x2="312" y2="54" stroke="' + c2 + '" stroke-opacity="0.6" stroke-width="1.2"/>' +
            '<rect x="30" y="38" width="84" height="32" rx="7" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.82"/>' +
            '<text x="72" y="58" text-anchor="middle" fill="' + c1 + '" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeA) + '</text>' +
            '<rect x="160" y="32" width="100" height="44" rx="10" fill="' + cardFill + '" stroke="' + c2 + '" stroke-opacity="0.9"/>' +
            '<text x="210" y="51" text-anchor="middle" fill="' + c2 + '" font-size="10" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.center) + '</text>' +
            '<text x="210" y="66" text-anchor="middle" fill="' + muted + '" font-size="8" font-family="Fira Code, monospace">' + escSvg(bp.sub) + '</text>' +
            '<rect x="306" y="38" width="84" height="32" rx="7" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.82"/>' +
            '<text x="348" y="58" text-anchor="middle" fill="' + c1 + '" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeB) + '</text>' +
            '<circle cx="136" cy="54" r="2.5" fill="' + c2 + '"/><circle cx="284" cy="54" r="2.5" fill="' + c1 + '"/>';
        } else if (bp.arch === 'hex-mesh') {
          b =
            '<path d="M98 54 L164 34 L256 34 L322 54 L256 76 L164 76 Z" stroke="' + grid + '" stroke-width="1.1" stroke-dasharray="3 3"/>' +
            '<path d="M116 54 H162 M258 54 H304" stroke="' + c1 + '" stroke-opacity="0.72" stroke-width="1.4"/>' +
            '<polygon points="72,27 112,38 112,70 72,81 32,70 32,38" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.85" stroke-width="1.3"/>' +
            '<text x="72" y="57" text-anchor="middle" fill="' + c1 + '" font-size="9" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeA) + '</text>' +
            '<polygon points="210,20 262,34 262,74 210,88 158,74 158,34" fill="' + cardFill + '" stroke="' + c2 + '" stroke-opacity="0.92" stroke-width="1.5"/>' +
            '<text x="210" y="51" text-anchor="middle" fill="' + c2 + '" font-size="10" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.center) + '</text>' +
            '<text x="210" y="66" text-anchor="middle" fill="' + muted + '" font-size="8" font-family="Fira Code, monospace">' + escSvg(bp.sub) + '</text>' +
            '<polygon points="348,27 388,38 388,70 348,81 308,70 308,38" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.85" stroke-width="1.3"/>' +
            '<text x="348" y="57" text-anchor="middle" fill="' + c1 + '" font-size="9" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeB) + '</text>' +
            '<circle cx="139" cy="54" r="2.4" fill="' + c2 + '"/><circle cx="281" cy="54" r="2.4" fill="' + c2 + '"/>';
        } else if (bp.arch === 'terminal-neural') {
          b =
            '<rect x="24" y="21" width="222" height="68" rx="8" fill="' + cardFill + '" stroke="' + grid + '"/>' +
            '<line x1="24" y1="37" x2="246" y2="37" stroke="' + grid + '" stroke-width="1"/>' +
            '<circle cx="37" cy="29" r="2.2" fill="var(--cov-rose)"/><circle cx="46" cy="29" r="2.2" fill="var(--cov-amber)"/><circle cx="55" cy="29" r="2.2" fill="var(--cov-emerald)"/>' +
            '<text x="68" y="32" fill="' + muted + '" font-size="8" font-family="Fira Code, monospace">' + escSvg(bp.nodeA) + '</text>' +
            '<text x="36" y="54" fill="' + c1 + '" font-size="9" font-family="Fira Code, monospace">' + escSvg(bp.center) + '</text>' +
            '<text x="36" y="71" fill="' + c2 + '" font-size="9" font-family="Fira Code, monospace">' + escSvg(bp.sub) + '</text>' +
            '<path d="M246 55 H270" stroke="' + c2 + '" stroke-width="1.4" stroke-dasharray="3 3"/>' +
            '<rect x="270" y="21" width="126" height="68" rx="8" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.82"/>' +
            '<circle cx="298" cy="43" r="4.5" fill="' + cardFill + '" stroke="' + c1 + '" stroke-width="1.5"/>' +
            '<circle cx="298" cy="67" r="4.5" fill="' + cardFill + '" stroke="var(--cov-violet)" stroke-width="1.5"/>' +
            '<circle cx="333" cy="55" r="5.5" fill="' + cardFill + '" stroke="' + c2 + '" stroke-width="1.7"/>' +
            '<circle cx="368" cy="43" r="4.5" fill="' + cardFill + '" stroke="var(--cov-emerald)" stroke-width="1.5"/>' +
            '<circle cx="368" cy="67" r="4.5" fill="' + cardFill + '" stroke="var(--cov-emerald)" stroke-width="1.5"/>' +
            '<path d="M303 44 L327 53 M303 66 L327 57 M339 53 L363 44 M339 57 L363 66" stroke="' + c1 + '" stroke-opacity="0.72" stroke-width="1.2"/>' +
            '<text x="333" y="83" text-anchor="middle" fill="' + c2 + '" font-size="8" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeB) + '</text>';
        } else if (bp.arch === 'fiber-prism') {
          b =
            '<polygon points="108,54 176,37 176,71" fill="' + c1 + '" fill-opacity="0.1"/>' +
            '<polygon points="244,54 304,33 304,75" fill="' + c2 + '" fill-opacity="0.1"/>' +
            '<path d="M108 54 H174 M246 54 L304 35 M246 54 L304 73" stroke="' + c1 + '" stroke-opacity="0.78" stroke-width="1.5"/>' +
            '<rect x="28" y="38" width="80" height="32" rx="7" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.86"/>' +
            '<text x="68" y="58" text-anchor="middle" fill="' + c1 + '" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeA) + '</text>' +
            '<polygon points="210,22 252,54 210,86 168,54" fill="' + cardFill + '" stroke="' + c2 + '" stroke-opacity="0.9" stroke-width="1.4"/>' +
            '<text x="210" y="52" text-anchor="middle" fill="' + c2 + '" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.center) + '</text>' +
            '<text x="210" y="64" text-anchor="middle" fill="' + muted + '" font-size="7.5" font-family="Fira Code, monospace">' + escSvg(bp.sub) + '</text>' +
            '<rect x="304" y="22" width="88" height="26" rx="6" fill="' + cardFill + '" stroke="' + c2 + '" stroke-opacity="0.82"/>' +
            '<text x="348" y="39" text-anchor="middle" fill="' + c2 + '" font-size="9" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeB) + '</text>' +
            '<rect x="304" y="60" width="88" height="26" rx="6" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.82"/>' +
            '<text x="348" y="77" text-anchor="middle" fill="' + c1 + '" font-size="9" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.extra || 'NODE 2') + '</text>' +
            '<circle cx="141" cy="54" r="2.5" fill="' + c2 + '"/>';
        } else if (bp.arch === 'packet-matrix') {
          b =
            '<rect x="26" y="23" width="144" height="32" rx="7" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.85"/>' +
            '<text x="98" y="43" text-anchor="middle" fill="' + c1 + '" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeA) + '</text>' +
            '<rect x="178" y="23" width="96" height="32" rx="7" fill="' + cardFill + '" stroke="' + c2 + '" stroke-opacity="0.85"/>' +
            '<text x="226" y="43" text-anchor="middle" fill="' + c2 + '" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.center) + '</text>' +
            '<rect x="282" y="23" width="60" height="32" rx="7" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.65"/>' +
            '<text x="312" y="43" text-anchor="middle" fill="' + c1 + '" font-size="9" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeB) + '</text>' +
            '<rect x="350" y="23" width="44" height="32" rx="7" fill="' + cardFill + '" stroke="' + grid + '"/>' +
            '<text x="372" y="43" text-anchor="middle" fill="' + muted + '" font-size="8.5" font-family="Fira Code, monospace">' + escSvg(bp.extra || 'ACK') + '</text>' +
            '<path d="M26 70 H394 M98 55 V70 M226 55 V70 M312 55 V70 M372 55 V70" stroke="' + grid + '" stroke-width="1.1"/>' +
            '<rect x="128" y="64" width="164" height="22" rx="5" fill="' + cardFill + '" stroke="' + c2 + '" stroke-opacity="0.6"/>' +
            '<text x="210" y="79" text-anchor="middle" fill="' + c2 + '" font-size="8.5" font-family="Fira Code, monospace" font-weight="600">' + escSvg(bp.sub) + '</text>';
        } else if (bp.arch === 'firewall-shield') {
          b =
            '<path d="M104 53 H156 M264 53 H316" stroke="' + c1 + '" stroke-opacity="0.68" stroke-width="1.4"/>' +
            '<path d="M104 38 L150 46" stroke="var(--cov-rose)" stroke-opacity="0.6" stroke-width="1.1" stroke-dasharray="3 2"/>' +
            '<rect x="28" y="35" width="78" height="36" rx="7" fill="' + cardFill + '" stroke="var(--cov-rose)" stroke-opacity="0.82"/>' +
            '<text x="67" y="57" text-anchor="middle" fill="var(--cov-rose)" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeA) + '</text>' +
            '<path d="M210 19 L264 31 V55 C264 72 238 83 210 90 C182 83 156 72 156 55 V31 Z" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.9" stroke-width="1.5"/>' +
            '<text x="210" y="49" text-anchor="middle" fill="' + c1 + '" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.center) + '</text>' +
            '<text x="210" y="65" text-anchor="middle" fill="' + c2 + '" font-size="8.2" font-family="Fira Code, monospace" font-weight="600">' + escSvg(bp.sub) + '</text>' +
            '<rect x="314" y="35" width="78" height="36" rx="7" fill="' + cardFill + '" stroke="' + c2 + '" stroke-opacity="0.85"/>' +
            '<text x="353" y="57" text-anchor="middle" fill="' + c2 + '" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeB) + '</text>' +
            '<circle cx="131" cy="53" r="2.4" fill="' + c1 + '"/><circle cx="289" cy="53" r="2.4" fill="' + c2 + '"/>';
        } else if (bp.arch === 'rack-telemetry') {
          b =
            '<rect x="28" y="22" width="114" height="66" rx="8" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.84"/>' +
            '<line x1="38" y1="43" x2="132" y2="43" stroke="' + grid + '" stroke-width="1"/>' +
            '<line x1="38" y1="63" x2="132" y2="63" stroke="' + grid + '" stroke-width="1"/>' +
            '<circle cx="44" cy="33" r="2.2" fill="var(--cov-emerald)"/><circle cx="44" cy="53" r="2.2" fill="' + c2 + '"/><circle cx="44" cy="75" r="2.2" fill="' + c1 + '"/>' +
            '<text x="53" y="36" fill="' + c1 + '" font-size="8.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeA) + '</text>' +
            '<text x="53" y="56" fill="' + muted + '" font-size="8" font-family="Fira Code, monospace">' + escSvg(bp.extra || 'PORT ACTIVE') + '</text>' +
            '<text x="53" y="78" fill="' + c2 + '" font-size="8" font-family="Fira Code, monospace">STATUS [UP]</text>' +
            '<path d="M142 55 H158" stroke="' + c2 + '" stroke-width="1.3" stroke-dasharray="3 2"/>' +
            '<rect x="158" y="22" width="234" height="66" rx="8" fill="' + cardFill + '" stroke="' + grid + '"/>' +
            '<text x="171" y="41" fill="' + c1 + '" font-size="8.8" font-family="Fira Code, monospace" font-weight="600">' + escSvg(bp.center) + '</text>' +
            '<text x="171" y="58" fill="' + c2 + '" font-size="8.6" font-family="Fira Code, monospace">' + escSvg(bp.sub) + '</text>' +
            '<text x="171" y="75" fill="' + muted + '" font-size="8.3" font-family="Fira Code, monospace">' + escSvg(bp.nodeB) + '</text>' +
            '<circle cx="369" cy="55" r="12" stroke="' + grid + '" stroke-width="2.8"/>' +
            '<circle cx="369" cy="55" r="12" stroke="' + c2 + '" stroke-width="2.8" stroke-dasharray="54 24" stroke-linecap="round"/>';
        } else if (bp.arch === 'wave-spectrum') {
          b =
            '<path d="M100 54 H116 M304 54 H320" stroke="' + c1 + '" stroke-opacity="0.72" stroke-width="1.4"/>' +
            '<rect x="26" y="37" width="76" height="34" rx="7" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.84"/>' +
            '<text x="64" y="58" text-anchor="middle" fill="' + c1 + '" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeA) + '</text>' +
            '<rect x="116" y="20" width="188" height="68" rx="9" fill="' + cardFill + '" stroke="' + c2 + '" stroke-opacity="0.82"/>' +
            '<line x1="126" y1="54" x2="294" y2="54" stroke="' + grid + '" stroke-width="0.9" stroke-dasharray="3 3"/>' +
            '<path d="M126 54 Q142 29 158 54 T190 54 T222 54 T254 54 T294 54" stroke="' + c2 + '" stroke-width="1.7" fill="none"/>' +
            '<path d="M126 54 Q148 72 170 54 T214 54 T258 54 T294 54" stroke="' + c1 + '" stroke-opacity="0.55" stroke-width="1.1" fill="none"/>' +
            '<text x="210" y="34" text-anchor="middle" fill="' + c1 + '" font-size="8.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.center) + '</text>' +
            '<text x="210" y="80" text-anchor="middle" fill="' + muted + '" font-size="8" font-family="Fira Code, monospace">' + escSvg(bp.sub) + '</text>' +
            '<rect x="318" y="37" width="76" height="34" rx="7" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.84"/>' +
            '<text x="356" y="58" text-anchor="middle" fill="' + c1 + '" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeB) + '</text>';
        } else if (bp.arch === 'silicon-die') {
          b =
            '<path d="M120 48 H156 M264 48 H300 M120 58 H144 L156 68 M300 58 H276 L264 68" stroke="' + c1 + '" stroke-opacity="0.72" stroke-width="1.4"/>' +
            '<path d="M178 18 V24 M194 18 V24 M210 18 V24 M226 18 V24 M242 18 V24 M178 82 V88 M194 82 V88 M210 82 V88 M226 82 V88 M242 82 V88" stroke="' + c2 + '" stroke-opacity="0.75" stroke-width="1.6"/>' +
            '<rect x="28" y="34" width="92" height="38" rx="7" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.82"/>' +
            '<text x="74" y="57" text-anchor="middle" fill="' + c1 + '" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeA) + '</text>' +
            '<rect x="156" y="24" width="108" height="58" rx="9" fill="' + cardFill + '" stroke="' + c2 + '" stroke-opacity="0.92" stroke-width="1.5"/>' +
            '<rect x="164" y="31" width="92" height="44" rx="6" fill="' + c2 + '" fill-opacity="0.06" stroke="' + grid + '"/>' +
            '<text x="210" y="50" text-anchor="middle" fill="' + c2 + '" font-size="10" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.center) + '</text>' +
            '<text x="210" y="65" text-anchor="middle" fill="' + muted + '" font-size="8.2" font-family="Fira Code, monospace">' + escSvg(bp.sub) + '</text>' +
            '<rect x="300" y="34" width="92" height="38" rx="7" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.82"/>' +
            '<text x="346" y="57" text-anchor="middle" fill="' + c1 + '" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeB) + '</text>';
        } else if (bp.arch === 'cloud-cluster') {
          b =
            '<path d="M84 26 Q210 8 336 26" stroke="' + c2 + '" stroke-opacity="0.6" stroke-width="1.2" stroke-dasharray="4 3"/>' +
            '<path d="M84 74 V84 H336 V74 M210 74 V84" stroke="' + grid + '" stroke-width="1.2"/>' +
            '<rect x="30" y="26" width="108" height="48" rx="8" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.84"/>' +
            '<text x="84" y="47" text-anchor="middle" fill="' + c1 + '" font-size="10" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeA) + '</text>' +
            '<text x="84" y="62" text-anchor="middle" fill="' + muted + '" font-size="8" font-family="Fira Code, monospace">' + escSvg(bp.extra || 'NODE A') + '</text>' +
            '<rect x="156" y="26" width="108" height="48" rx="8" fill="' + cardFill + '" stroke="' + c2 + '" stroke-opacity="0.9"/>' +
            '<text x="210" y="47" text-anchor="middle" fill="' + c2 + '" font-size="10" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.center) + '</text>' +
            '<text x="210" y="62" text-anchor="middle" fill="' + muted + '" font-size="8" font-family="Fira Code, monospace">' + escSvg(bp.sub) + '</text>' +
            '<rect x="282" y="26" width="108" height="48" rx="8" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.84"/>' +
            '<text x="336" y="47" text-anchor="middle" fill="' + c1 + '" font-size="10" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeB) + '</text>' +
            '<text x="336" y="62" text-anchor="middle" fill="' + muted + '" font-size="8" font-family="Fira Code, monospace">SYNC OK</text>' +
            '<circle cx="210" cy="84" r="2.6" fill="' + c2 + '"/>';
        } else if (bp.arch === 'cyber-radar') {
          b =
            '<circle cx="88" cy="54" r="32" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.5"/>' +
            '<circle cx="88" cy="54" r="21" stroke="' + grid + '" stroke-width="1"/>' +
            '<circle cx="88" cy="54" r="10" stroke="' + c2 + '" stroke-opacity="0.65" stroke-width="1"/>' +
            '<path d="M88 54 L112 32 A32 32 0 0 1 119 54 Z" fill="' + c2 + '" fill-opacity="0.2"/>' +
            '<line x1="56" y1="54" x2="120" y2="54" stroke="' + grid + '" stroke-width="0.9"/>' +
            '<line x1="88" y1="22" x2="88" y2="86" stroke="' + grid + '" stroke-width="0.9"/>' +
            '<circle cx="102" cy="41" r="2.4" fill="' + c2 + '"/><circle cx="74" cy="64" r="2.2" fill="var(--cov-emerald)"/>' +
            '<path d="M120 54 H162" stroke="' + c2 + '" stroke-width="1.4" stroke-dasharray="3 3"/>' +
            '<rect x="162" y="21" width="228" height="31" rx="7" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.85"/>' +
            '<text x="176" y="40" fill="' + c1 + '" font-size="9.5" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.center) + '</text>' +
            '<text x="378" y="40" text-anchor="end" fill="' + c2 + '" font-size="8" font-family="Fira Code, monospace">' + escSvg(bp.nodeA) + '</text>' +
            '<rect x="162" y="59" width="228" height="30" rx="7" fill="' + cardFill + '" stroke="' + grid + '"/>' +
            '<text x="176" y="78" fill="' + c2 + '" font-size="8.8" font-family="Fira Code, monospace">' + escSvg(bp.sub) + '</text>' +
            '<text x="378" y="78" text-anchor="end" fill="' + muted + '" font-size="8" font-family="Fira Code, monospace">' + escSvg(bp.nodeB) + '</text>';
        } else {
          b =
            '<path d="M36 54 H384" stroke="' + grid + '" stroke-width="1.2" stroke-dasharray="4 3"/>' +
            '<path d="M68 32 H352" stroke="' + c1 + '" stroke-opacity="0.28" stroke-width="1"/>' +
            '<rect x="24" y="34" width="78" height="38" rx="7" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.82"/>' +
            '<text x="63" y="57" text-anchor="middle" fill="' + c1 + '" font-size="9" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeA) + '</text>' +
            '<rect x="118" y="34" width="84" height="38" rx="7" fill="' + cardFill + '" stroke="' + c2 + '" stroke-opacity="0.88"/>' +
            '<text x="160" y="57" text-anchor="middle" fill="' + c2 + '" font-size="9" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.center) + '</text>' +
            '<rect x="218" y="34" width="84" height="38" rx="7" fill="' + cardFill + '" stroke="' + c1 + '" stroke-opacity="0.88"/>' +
            '<text x="260" y="57" text-anchor="middle" fill="' + c1 + '" font-size="9" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.sub) + '</text>' +
            '<rect x="318" y="34" width="78" height="38" rx="7" fill="' + cardFill + '" stroke="' + c2 + '" stroke-opacity="0.85"/>' +
            '<text x="357" y="57" text-anchor="middle" fill="' + c2 + '" font-size="9" font-family="Fira Code, monospace" font-weight="700">' + escSvg(bp.nodeB) + '</text>' +
            '<circle cx="110" cy="53" r="2.3" fill="' + c2 + '"/><circle cx="210" cy="53" r="2.3" fill="' + c1 + '"/><circle cx="310" cy="53" r="2.3" fill="' + c2 + '"/>';
        }

        return '<svg viewBox="0 0 420 118" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" fill="none" aria-hidden="true">' + studioBackdrop + hud + b + foot + '</svg>';
      }

      function findMatch(txt) {
        if (!txt) return null;
        for (var i = 0; i < SM_COVER_SPECS.length; i++) {
          try {
            if (new RegExp(SM_COVER_SPECS[i].rx, SM_COVER_SPECS[i].fl).test(txt)) {
              return SM_COVER_SPECS[i];
            }
          } catch (eRx) {}
        }
        return null;
      }

      var matched = findMatch(titleStr) || findMatch(bodyStr) || findMatch(labelStr);
      if (!matched) {
        var hash = 0;
        for (var j = 0; j < combined.length; j++) {
          hash = ((hash * 31) + combined.charCodeAt(j)) >>> 0;
        }
        matched = SM_COVER_SPECS[hash % SM_COVER_SPECS.length];
      }

      if (matched.id === 'tkj-coding-web' && !/kka|kecerdasan artifisial|\\bai\\b|pascal|algoritma/i.test(combined)) {
        return renderBp({
          arch: 'terminal-neural',
          a1: 'cyan',
          a2: 'blue',
          hudTag: 'PEMROGRAMAN WEB \\u00b7 FASE F',
          nodeA: 'index.html & app.js',
          center: '<section class="web-app">',
          sub: 'const ui = renderDOM(state);',
          nodeB: 'HTTP 200 OK',
          footer: 'PEMROGRAMAN WEB \\u00b7 STATIS & DINAMIS \\u00b7 FASE F'
        });
      }
      return renderBp(matched.bp);
    }

    function hideLegacyMediaNode(imgEl) {
      if (!imgEl || !imgEl.classList) return;
      var holder = imgEl.closest ? imgEl.closest('.separator, figure, p, div') : null;
      if (holder && holder.id !== undefined && !holder.classList.contains('post-body')) {
        var holderTxt = (holder.textContent || '').replace(/[\\u200B-\\u200D\\uFEFF\\s]+/g, '');
        var otherImgs = holder.querySelectorAll('img');
        var visibleImgs = 0;
        otherImgs.forEach(function(im) {
          if (im !== imgEl && !im.classList.contains('sm-replaced-legacy-hero')) visibleImgs++;
        });
        if (holderTxt.length <= 30 && visibleImgs === 0 && !holder.querySelector('table, iframe, pre, .act-deck, .gs-deck, .sm-ai-diagram')) {
          holder.classList.add('sm-replaced-legacy-hero');
          return;
        }
      }
      imgEl.classList.add('sm-replaced-legacy-hero');
    }

    function suppressLeadingLegacyHero(postBody) {
      if (!postBody) return;
      var imgs = postBody.querySelectorAll('img');
      var firstImg = null;
      for (var i = 0; i < imgs.length; i++) {
        var candidate = imgs[i];
        if (!candidate.closest || !candidate.closest('.act-deck, .gs-deck, .code-frame, table, .sm-ai-diagram')) {
          firstImg = candidate;
          break;
        }
      }
      if (!firstImg) return;

      var beforeLen = 0;
      try {
        var walker = document.createTreeWalker(postBody, NodeFilter.SHOW_TEXT, null, false);
        var tNode;
        while ((tNode = walker.nextNode())) {
          var pos = firstImg.compareDocumentPosition(tNode);
          if ((pos & 2) === 0) break; // stop once past firstImg (DOCUMENT_POSITION_PRECEDING = 2)
          var pEl = tNode.parentElement;
          if (pEl && pEl.closest && pEl.closest('.sm-ai-diagram, .sm-ai-caption, .post-cover-visual, .sm-auto-svg, script, style')) {
            continue;
          }
          beforeLen += (tNode.nodeValue || '').replace(/[\\u200B-\\u200D\\uFEFF\\s]+/g, '').length;
          if (beforeLen > 40) break;
        }
      } catch (errR) {
        beforeLen = 999;
      }

      if (beforeLen <= 30) {
        hideLegacyMediaNode(firstImg);
      }
    }

    function repairMangledPostSvgs(postBody) {
      if (!postBody || !postBody.querySelectorAll) return;

      // 1. Rescue any sm-auto-svg shortcode accidentally pasted inside <svg> by Blogger editor
      postBody.querySelectorAll('.sm-ai-diagram').forEach(function(diag) {
        var svgEl = diag.querySelector('svg');
        if (!svgEl) return;
        var svgTxt = svgEl.textContent || '';
        if (svgTxt.indexOf('sm-auto-svg') !== -1) {
          var apiM = svgTxt.match(/data-api\\s*=\\s*["']([^"']+)["']/i);
          var scopeM = svgTxt.match(/data-scope\\s*=\\s*["']([^"']+)["']/i);
          if (apiM && apiM[1] && !postBody.querySelector('.sm-auto-svg')) {
            var realMarker = document.createElement('div');
            realMarker.className = 'sm-auto-svg';
            realMarker.setAttribute('data-api', apiM[1].replace(/:\\/\\/ais-dev-/i, '://ais-pre-'));
            realMarker.setAttribute('data-scope', scopeM && scopeM[1] ? scopeM[1] : 'replace-consolidated');
            realMarker.setAttribute('data-clean-prose', 'true');
            postBody.appendChild(realMarker);
          }
          var hasShapes = !!svgEl.querySelector('rect, circle, ellipse, line, path, polygon, polyline');
          if (!hasShapes && diag.parentNode) {
            diag.parentNode.removeChild(diag);
            return;
          }
          Array.prototype.slice.call(svgEl.childNodes).forEach(function(ch) {
            if (ch.nodeType === 3 && (ch.nodeValue || '').indexOf('sm-auto-svg') !== -1) {
              svgEl.removeChild(ch);
            }
          });
        }
      });

      // 2. Unwrap Blogger HTML5-nested leaf SVG shapes (<rect><text>...</text></rect>)
      var leafTagMap = {
        rect: true,
        circle: true,
        ellipse: true,
        line: true,
        path: true,
        polygon: true,
        polyline: true,
        stop: true,
        fegaussianblur: true,
        femergenode: true,
        use: true
      };
      var leafAllowedMap = {
        title: true,
        desc: true,
        animate: true,
        animatetransform: true,
        animatemotion: true,
        set: true
      };

      postBody.querySelectorAll('.sm-ai-diagram svg').forEach(function(svgEl) {
        var changed = true;
        var guard = 0;
        while (changed && guard < 1500) {
          changed = false;
          guard++;
          var allNodes = svgEl.querySelectorAll('*');
          for (var i = 0; i < allNodes.length; i++) {
            var node = allNodes[i];
            var tag = (node.nodeName || '').toLowerCase();
            if (!leafTagMap[tag]) continue;
            var parent = node.parentNode;
            if (!parent) continue;
            var kids = Array.prototype.slice.call(node.childNodes);
            for (var k = kids.length - 1; k >= 0; k--) {
              var kid = kids[k];
              if (kid.nodeType === 1) {
                var kidTag = (kid.nodeName || '').toLowerCase();
                if (!leafAllowedMap[kidTag]) {
                  parent.insertBefore(kid, node.nextSibling);
                  changed = true;
                }
              } else if (kid.nodeType === 3 && /\\S/.test(kid.nodeValue || '')) {
                parent.insertBefore(kid, node.nextSibling);
                changed = true;
              }
            }
            if (changed) break;
          }
        }
      });

      // 3. Hide duplicate hero diagrams inside post body
      var heroDiags = postBody.querySelectorAll('.sm-ai-diagram[data-sm-role="hero"]');
      for (var h = 1; h < heroDiags.length; h++) {
        heroDiags[h].classList.add('sm-replaced-legacy-hero');
      }
    }

    function upgradeFeedBentoCards() {
      var cw = document.getElementById('content-wrapper');
      var isFocus = cw && cw.classList.contains('single-focus-mode');
      var posts = document.querySelectorAll('.posts-feed-grid .post');
      posts.forEach(function(post) {
        var hasSheet = post.querySelector('.gs-deck, iframe[src*="docs.google.com/spreadsheets"]');
        if (hasSheet) {
          post.classList.add('post-featured-wide');
        }
        var postBody = post.querySelector('.post-body');
        if (postBody) {
          repairMangledPostSvgs(postBody);
          suppressLeadingLegacyHero(postBody);
        }
        if (post.querySelector('.post-cover-visual')) return;

        var aiHeroWrap = postBody ? postBody.querySelector('.sm-ai-diagram[data-sm-role="hero"]:not(.sm-replaced-legacy-hero)') : null;
        var aiHeroSvg = aiHeroWrap ? aiHeroWrap.querySelector('svg') : null;

        var cat = post.querySelector('.post-category-text');
        var labels = post.querySelector('.post-labels-list');
        var ttl = post.querySelector('.post-title');
        var titleStr = ttl ? ttl.textContent : '';
        var labelStr = (cat ? cat.textContent : '') + ' ' + (labels ? labels.textContent : '');
        var bodyStr = postBody ? (postBody.textContent || '').slice(0, 900) : '';

        var cover = document.createElement('div');
        if (isFocus && aiHeroWrap && aiHeroSvg) {
          cover.className = 'post-cover-visual is-article-hero has-ai-svg';
          var heroLabel = aiHeroWrap.getAttribute('aria-label') || titleStr || 'Cover Diagram Materi';
          cover.setAttribute('aria-label', heroLabel);
          cover.appendChild(aiHeroSvg.cloneNode(true));
          postBody.querySelectorAll('.sm-ai-diagram[data-sm-role="hero"]').forEach(function(hWrap) {
            hWrap.classList.add('sm-replaced-legacy-hero');
          });
        } else {
          cover.className = isFocus ? 'post-cover-visual is-article-hero' : 'post-cover-visual';
          cover.innerHTML = buildTopicSvg(titleStr, bodyStr, labelStr);
        }

        if (isFocus && postBody && postBody.parentNode) {
          postBody.parentNode.insertBefore(cover, postBody);
        } else {
          var firstChild = post.firstElementChild;
          if (firstChild) {
            firstChild.insertBefore(cover, firstChild.firstChild);
          }
        }
      });

      // Balance 8-post (or any odd regular card count) homepage feed rows cleanly without orphan empty gaps
      if (!isFocus && posts.length > 1) {
        var regularPosts = [];
        posts.forEach(function(p) {
          p.classList.remove('post-balance-wide');
          if (!p.classList.contains('post-featured-wide') && !p.querySelector('.gs-deck')) {
            regularPosts.push(p);
          }
        });
        if (regularPosts.length > 1 && regularPosts.length % 2 === 1) {
          regularPosts[regularPosts.length - 1].classList.add('post-balance-wide');
        }
      }
    }

    function cleanLegacyInlineProseStyles(body) {
      if (!body || !body.querySelectorAll) return;
      var styledNodes = body.querySelectorAll('[style]');
      styledNodes.forEach(function(el) {
        if (!el || !el.style) return;
        if (el.closest && el.closest('.gs-deck, .act-deck, .code-frame, .gs-post-table-wrap, .sm-ai-diagram, .google-auto-placed, ins, pre, code, table')) {
          return;
        }
        if (el.classList && (el.classList.contains('post-cover-visual') || el.classList.contains('sm-ai-diagram'))) {
          return;
        }
        el.style.removeProperty('background-color');
        el.style.removeProperty('background');
        el.style.removeProperty('font-family');
        var col = (el.style.color || '').replace(/\\s+/g, '').toLowerCase();
        if (
          col === '#222' ||
          col === '#222222' ||
          col === '#333' ||
          col === '#333333' ||
          col === '#000' ||
          col === '#000000' ||
          col === 'black' ||
          col === '#ffa400' ||
          col === 'rgb(34,34,34)' ||
          col === 'rgb(0,0,0)'
        ) {
          el.style.removeProperty('color');
        }
        if (el.tagName === 'SPAN' || el.tagName === 'FONT') {
          el.style.removeProperty('font-size');
        }
      });
    }

    function isLegacySectionHeadingText(rawText) {
      if (!rawText || rawText.length < 3 || rawText.length > 82) return false;
      if (/https?:\\/\\//i.test(rawText)) return false;
      if (/^[a-e]\\.\\s+/i.test(rawText) && rawText.charAt(0) === rawText.charAt(0).toLowerCase()) return false;

      if (
        rawText === rawText.toUpperCase() &&
        /[A-Z]{3,}/.test(rawText) &&
        !/[.,;!?]$/.test(rawText)
      ) {
        return true;
      }

      if (/^(?:Pendahuluan|Rangkuman|Ringkasan|Kesimpulan|Zona Aktivitas|Evaluasi|Ulangan Akhir Bab(?:\\s+\\d+)?|Uji Kompetensi(?:\\s+\\d+)?)$/i.test(rawText)) {
        return true;
      }

      if (/^(?:\\([A-Z]\\)|[A-Z]\\.)\\s+[A-Z0-9]/.test(rawText) && !/[.!?]$/.test(rawText)) {
        return true;
      }

      if (/^\\d+\\.\\s+[A-Z][^.!?]{2,65}$/.test(rawText) && rawText.length <= 68) {
        return true;
      }

      return false;
    }

    function formatArticleProse(targetBody) {
      var listBodies = targetBody ? [targetBody] : document.querySelectorAll('.post-body');
      listBodies.forEach(function(body) {
        // 1. Bersihkan zero-width space (\\u200B / \\uFEFF) & style inline legacy di luar blok kode/widget
        try {
          var walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, null, false);
          var tNode;
          while ((tNode = walker.nextNode())) {
            var pEl = tNode.parentElement;
            if (pEl && pEl.closest && pEl.closest('pre, code, .code-frame, .gs-deck, .act-deck, .sm-ai-diagram')) continue;
            if (/[\\u200B\\uFEFF]/.test(tNode.nodeValue || '')) {
              tNode.nodeValue = tNode.nodeValue.replace(/[\\u200B\\uFEFF]+/g, '');
            }
          }
        } catch (errWalk) {}

        cleanLegacyInlineProseStyles(body);

        // 2. Rapikan blok spasi kosong di bagian paling awal artikel setelah legacy hero disembunyikan
        var kids = body.children;
        for (var k = 0; k < Math.min(kids.length, 6); k++) {
          var kEl = kids[k];
          if (!kEl || kEl.classList.contains('sm-replaced-legacy-hero')) continue;
          var kText = (kEl.textContent || '').replace(/[\\u200B-\\u200D\\uFEFF\\s]+/g, '');
          if (kText.length === 0 && !kEl.querySelector('img, iframe, table, pre, svg, button, .act-deck, .gs-deck')) {
            kEl.classList.add('sm-empty-spacer');
          } else {
            break;
          }
        }

        // 3. Terapkan rata kanan-kiri (justify) untuk paragraf & deteksi subjudul bagian (mis. PENDAHULUAN, (B) ...)
        var blocks = body.querySelectorAll('p, div');
        blocks.forEach(function(el) {
          if (!el || !el.classList) return;
          if (el.classList.contains('sm-replaced-legacy-hero') || el.classList.contains('sm-empty-spacer') || el.classList.contains('post-cover-visual') || el.classList.contains('sm-ai-diagram') || el.classList.contains('sm-ai-caption') || el.classList.contains('sm-auto-svg')) return;
          if (el.closest && el.closest('.gs-deck, .act-deck, .code-frame, .gs-post-table-wrap, .sm-ai-diagram, .google-anno-skip, .google-auto-placed, ins, pre, table, blockquote, form')) return;

          // Lewati wrapper luar yang masih memuat sub-blok paragraf/tabel/deck
          if (el.querySelector('p, div:not(.google-anno-skip):not(.separator), table, ul, ol, pre, blockquote, iframe, .act-deck, .gs-deck, .code-frame, .gs-post-table-wrap, .sm-ai-diagram')) {
            return;
          }

          var rawText = (el.textContent || '').replace(/\\s+/g, ' ').trim();
          if (!rawText) {
            if (!el.querySelector('img, iframe, svg, table, pre, button, input, video, canvas, hr, .act-deck, .gs-deck')) {
              el.classList.add('sm-empty-spacer');
            }
            return;
          }

          if (isLegacySectionHeadingText(rawText) || (el.classList.contains('separator') && rawText.length >= 3 && rawText.length <= 52 && !/https?:\\/\\//i.test(rawText))) {
            el.classList.remove('sm-prose-p');
            el.classList.add('sm-article-subheading');
            if (/^\\(([A-Z])\\)\\s+/.test(rawText) && !el.querySelector('img, a, iframe')) {
              el.textContent = rawText.replace(/^\\(([A-Z])\\)\\s+/, '$1. ');
            }
            return;
          }

          // Jangan paksa justify pada label singkat bercetak tebal (mis. Mapel Kejuruan)
          var boldText = '';
          el.querySelectorAll('b, strong').forEach(function(b) { boldText += (b.textContent || '') + ' '; });
          if (rawText.length <= 45 && !/[.!?]$/.test(rawText) && boldText.replace(/\\s+/g, ' ').trim() === rawText) {
            return;
          }

          // Jangan paksa justify pada baris pendek yang hanya berisi link / gambar / iframe
          if (rawText.length < 28 && el.querySelector('a, img, iframe, button')) return;
          if (el.tagName === 'P' || rawText.length >= 24) {
            el.classList.add('sm-prose-p');
          }
        });
      });
    }

    function upgradeBloggerThumbUrl(url) {
      if (!url) return url;
      if (url.indexOf('googleusercontent.com') !== -1) {
        return url
          .replace(/\\/(?:s\\d+|w\\d+-h\\d+)(?:-c)?\\//i, '/s1600/')
          .replace(/=s\\d+(?:-c)?$/i, '=s1600');
      }
      return url;
    }

    function getOrCreateActivityLightbox() {
      var lb = document.getElementById('sm-act-lightbox');
      if (lb) return lb;
      lb = document.createElement('div');
      lb.id = 'sm-act-lightbox';
      lb.className = 'act-lightbox';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.setAttribute('aria-label', 'Pratinjau Gambar Resolusi Penuh');

      var card = document.createElement('div');
      card.className = 'act-lightbox-card';
      card.addEventListener('click', function(e) { e.stopPropagation(); });

      var bar = document.createElement('div');
      bar.className = 'act-lightbox-bar';
      var cap = document.createElement('span');
      cap.id = 'sm-act-lb-cap';
      cap.textContent = 'Pratinjau Kode';
      var btnClose = document.createElement('button');
      btnClose.type = 'button';
      btnClose.className = 'act-lightbox-close';
      btnClose.textContent = 'Tutup \\u00d7';
      btnClose.addEventListener('click', function() { lb.classList.remove('is-visible'); });
      bar.appendChild(cap);
      bar.appendChild(btnClose);

      var wrap = document.createElement('div');
      wrap.id = 'sm-act-lb-wrap';
      wrap.className = 'act-lightbox-imgwrap';
      var img = document.createElement('img');
      img.id = 'sm-act-lb-img';
      img.alt = 'Pratinjau Kode';
      wrap.appendChild(img);

      card.appendChild(bar);
      card.appendChild(wrap);
      lb.appendChild(card);
      lb.addEventListener('click', function() { lb.classList.remove('is-visible'); });
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') lb.classList.remove('is-visible');
      });
      document.body.appendChild(lb);
      return lb;
    }

    function openActivityLightbox(imgSrc, captionText) {
      var lb = getOrCreateActivityLightbox();
      var wrap = document.getElementById('sm-act-lb-wrap');
      var cap = document.getElementById('sm-act-lb-cap');
      if (wrap) {
        wrap.classList.remove('is-svg-mode');
        var img = document.createElement('img');
        img.id = 'sm-act-lb-img';
        img.src = upgradeBloggerThumbUrl(imgSrc);
        img.alt = captionText || 'Pratinjau Kode';
        wrap.replaceChildren(img);
      }
      if (cap) cap.textContent = captionText || 'Pratinjau Kode HD';
      lb.classList.add('is-visible');
    }

    function openSvgLightbox(svgNode, captionText) {
      if (!svgNode) return;
      var lb = getOrCreateActivityLightbox();
      var wrap = document.getElementById('sm-act-lb-wrap');
      var cap = document.getElementById('sm-act-lb-cap');
      if (wrap) {
        wrap.classList.add('is-svg-mode');
        var cloned = svgNode.cloneNode(true);
        wrap.replaceChildren(cloned);
      }
      if (cap) cap.textContent = captionText || 'Pratinjau Diagram SVG (Geser jika di layar kecil)';
      lb.classList.add('is-visible');
    }

    function initSvgZoomHandlers(rootPost) {
      if (!rootPost || !rootPost.querySelectorAll) return;
      var targets = rootPost.querySelectorAll('.post-body .sm-ai-diagram:not(.sm-replaced-legacy-hero), .post-cover-visual.has-ai-svg');
      targets.forEach(function(box) {
        if (box.getAttribute('data-sm-zoom-init') === '1') return;
        var svgEl = box.querySelector('svg');
        if (!svgEl) return;
        box.setAttribute('data-sm-zoom-init', '1');
        box.classList.add('is-zoomable');

        var titleText = box.getAttribute('aria-label') || '';
        var capEl = box.querySelector('.sm-ai-caption');
        if (!titleText && capEl) titleText = (capEl.textContent || '').trim();
        if (!titleText) {
          var tEl = svgEl.querySelector('text');
          titleText = tEl ? (tEl.textContent || '').trim() : 'Diagram Materi';
        }

        if (!box.querySelector('.sm-svg-zoom-btn')) {
          var zBtn = document.createElement('button');
          zBtn.type = 'button';
          zBtn.className = 'sm-svg-zoom-btn';
          zBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6M8 11h6"/></svg><span>Perbesar</span>';
          zBtn.setAttribute('aria-label', 'Perbesar diagram ' + titleText);
          zBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            openSvgLightbox(box.querySelector('svg'), titleText);
          });
          box.appendChild(zBtn);
        }

        box.addEventListener('click', function() {
          openSvgLightbox(box.querySelector('svg'), titleText);
        });
      });
    }

    function upgradeKdCallout(post, postBody) {
      if (!postBody || postBody.querySelector('.sm-kd-box')) return;
      var titleEl = post ? post.querySelector('.post-title') : null;
      var pageTitleLow = (titleEl ? titleEl.textContent : '').replace(/\\s+/g, ' ').trim().toLowerCase();

      // Hide redundant first H2/H3 at top of post body if it merely repeats the post title
      var firstEl = postBody.firstElementChild;
      var scanCount = 0;
      while (firstEl && scanCount < 4) {
        scanCount++;
        if (firstEl.classList && (firstEl.classList.contains('sm-replaced-legacy-hero') || firstEl.classList.contains('sm-empty-spacer') || firstEl.classList.contains('sm-ai-diagram'))) {
          firstEl = firstEl.nextElementSibling;
          continue;
        }
        if (/^H[1-3]$/.test(firstEl.tagName)) {
          var headLow = (firstEl.textContent || '').replace(/\\s+/g, ' ').trim().toLowerCase();
          if (headLow.length >= 6 && pageTitleLow.indexOf(headLow) !== -1 && !/pendahuluan|kompetensi/i.test(headLow)) {
            firstEl.classList.add('sm-empty-spacer');
          }
        }
        break;
      }

      // Wrap Kompetensi Dasar / Tujuan Pembelajaran heading + its short competency points
      var headings = postBody.querySelectorAll('h2, h3, .sm-article-subheading');
      for (var i = 0; i < headings.length; i++) {
        var h = headings[i];
        if (h.closest && h.closest('.sm-kd-box, .act-deck, .gs-deck')) continue;
        var hTxt = (h.textContent || '').replace(/\\s+/g, ' ').trim();
        if (!/^(?:Kompetensi Dasar|Tujuan Pembelajaran|Capaian Pembelajaran)$/i.test(hTxt)) continue;

        var siblings = [];
        var cur = h.nextElementSibling;
        while (cur && siblings.length < 5) {
          if (/^H[1-6]$/.test(cur.tagName) || (cur.classList && (cur.classList.contains('sm-article-subheading') || cur.classList.contains('sm-ai-diagram')))) {
            break;
          }
          var pTxt = (cur.textContent || '').replace(/\\s+/g, ' ').trim();
          if (cur.tagName === 'P' && (/^(?:\\d+\\.\\d+|Siswa|Peserta didik)/i.test(pTxt) || pTxt.length <= 160)) {
            siblings.push(cur);
            cur = cur.nextElementSibling;
          } else {
            break;
          }
        }

        if (siblings.length > 0 && h.parentNode) {
          var box = document.createElement('div');
          box.className = 'sm-kd-box';
          var badge = document.createElement('div');
          badge.className = 'sm-kd-badge';
          badge.textContent = 'Target Belajar Bab Ini';
          box.appendChild(badge);
          h.parentNode.insertBefore(box, h);
          box.appendChild(h);
          siblings.forEach(function(sib) { box.appendChild(sib); });
        }
        break;
      }
    }

    function upgradeInteractiveMcqQuiz(postBody) {
      if (!postBody || !postBody.querySelectorAll) return;
      var olLists = postBody.querySelectorAll('ol');
      olLists.forEach(function(ol) {
        if (ol.closest && ol.closest('.act-deck, .gs-deck, .sm-quiz-deck')) return;
        if (ol.parentElement && ol.parentElement.tagName === 'LI') return;

        var items = [];
        for (var i = 0; i < ol.children.length; i++) {
          var li = ol.children[i];
          if (li.tagName !== 'LI') continue;
          var subOl = null;
          for (var c = 0; c < li.children.length; c++) {
            if (li.children[c].tagName === 'OL') {
              subOl = li.children[c];
              break;
            }
          }
          if (!subOl || subOl.children.length < 2) continue;

          // Extract question stem text excluding nested sub-<ol>
          var stemParts = [];
          for (var n = 0; n < li.childNodes.length; n++) {
            if (li.childNodes[n] === subOl) continue;
            stemParts.push(li.childNodes[n].textContent || '');
          }
          var stem = stemParts.join(' ').replace(/\\s+/g, ' ').trim();
          var opts = [];
          for (var o = 0; o < subOl.children.length; o++) {
            var optLi = subOl.children[o];
            if (optLi.tagName !== 'LI') continue;
            var letter = String.fromCharCode(97 + opts.length);
            opts.push({
              key: letter,
              text: (optLi.textContent || '').replace(/\\s+/g, ' ').trim()
            });
          }

          if (stem && opts.length >= 2) {
            items.push({
              num: items.length + 1,
              stem: stem,
              opts: opts,
              answer: (li.getAttribute('data-answer') || '').trim().toLowerCase(),
              explain: (li.getAttribute('data-explain') || '').trim()
            });
          }
        }

        if (items.length < 2 || !ol.parentNode) return;

        var hasAnyKey = items.some(function(it) { return /^[a-e]$/.test(it.answer); });
        var deck = document.createElement('div');
        deck.className = 'sm-quiz-deck';

        var toolbar = document.createElement('div');
        toolbar.className = 'sm-quiz-toolbar';
        var scoreEl = document.createElement('span');
        scoreEl.className = 'sm-quiz-score';
        scoreEl.textContent = hasAnyKey
          ? 'Latihan Interaktif: 0 / ' + items.length + ' terjawab'
          : 'Mode Latihan Mandiri (' + items.length + ' soal pilihan ganda)';
        var resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'sm-quiz-reset';
        resetBtn.textContent = 'Ulangi Kuis';
        toolbar.appendChild(scoreEl);
        toolbar.appendChild(resetBtn);
        deck.appendChild(toolbar);

        var cardCtrls = [];

        function updateScore() {
          var answered = 0;
          var correct = 0;
          cardCtrls.forEach(function(ctrl) {
            if (ctrl.chosen) {
              answered++;
              if (ctrl.item.answer && ctrl.chosen === ctrl.item.answer) correct++;
            }
          });
          if (hasAnyKey) {
            scoreEl.textContent = 'Skor Latihan: ' + correct + ' benar (' + answered + '/' + items.length + ' terjawab)';
          } else {
            scoreEl.textContent = 'Mode Latihan Mandiri: ' + answered + ' / ' + items.length + ' soal ditandai';
          }
        }

        items.forEach(function(item) {
          var card = document.createElement('div');
          card.className = 'sm-quiz-item';

          var qRow = document.createElement('div');
          qRow.className = 'sm-quiz-q';
          var numBadge = document.createElement('span');
          numBadge.className = 'sm-quiz-num';
          numBadge.textContent = String(item.num);
          var stemSpan = document.createElement('span');
          stemSpan.textContent = item.stem;
          qRow.appendChild(numBadge);
          qRow.appendChild(stemSpan);
          card.appendChild(qRow);

          var optsWrap = document.createElement('div');
          optsWrap.className = 'sm-quiz-opts';
          var explainBox = document.createElement('div');
          explainBox.className = 'sm-quiz-explain';

          var ctrl = { item: item, chosen: '', btns: [], explainBox: explainBox };

          item.opts.forEach(function(opt) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sm-quiz-opt';

            var kSpan = document.createElement('span');
            kSpan.className = 'sm-quiz-opt-key';
            kSpan.textContent = opt.key.toUpperCase();

            var tSpan = document.createElement('span');
            tSpan.textContent = opt.text;

            btn.appendChild(kSpan);
            btn.appendChild(tSpan);

            btn.addEventListener('click', function() {
              ctrl.chosen = opt.key;
              ctrl.btns.forEach(function(bObj) {
                bObj.el.classList.remove('is-selected', 'is-correct', 'is-wrong');
                if (item.answer) {
                  if (bObj.key === item.answer) {
                    bObj.el.classList.add('is-correct');
                  } else if (bObj.key === opt.key) {
                    bObj.el.classList.add('is-wrong');
                  }
                } else if (bObj.key === opt.key) {
                  bObj.el.classList.add('is-selected');
                }
              });

              if (item.answer) {
                var isRight = opt.key === item.answer;
                explainBox.textContent = (isRight ? 'Benar! ' : 'Kurang tepat (kunci: ' + item.answer.toUpperCase() + '). ') + (item.explain || '');
                explainBox.classList.add('is-visible');
              } else {
                explainBox.classList.remove('is-visible');
              }
              updateScore();
            });

            ctrl.btns.push({ key: opt.key, el: btn });
            optsWrap.appendChild(btn);
          });

          card.appendChild(optsWrap);
          card.appendChild(explainBox);
          deck.appendChild(card);
          cardCtrls.push(ctrl);
        });

        resetBtn.addEventListener('click', function() {
          cardCtrls.forEach(function(ctrl) {
            ctrl.chosen = '';
            ctrl.btns.forEach(function(bObj) {
              bObj.el.classList.remove('is-selected', 'is-correct', 'is-wrong');
            });
            ctrl.explainBox.classList.remove('is-visible');
            ctrl.explainBox.textContent = '';
          });
          updateScore();
        });

        ol.parentNode.insertBefore(deck, ol);
        ol.style.display = 'none';
      });
    }

    function appendInlineCodeNodes(parentEl, textStr) {
      var tokenRe = new RegExp('(<\\\\/?[a-zA-Z!][a-zA-Z0-9-]*(?:\\\\s+[^>]*)?>|\\\\b[a-zA-Z_][a-zA-Z0-9_.]*\\\\([^)]*\\\\)|\\\\b(?:getElementById|querySelectorAll|querySelector|innerText|innerHTML|classList|createElement|appendChild|addEventListener|lineWidth|background-color|flex-direction|justify-content|align-items|var|let|const|if\\\\/else|forEach|Boolean|String|Number|Array|Object)\\\\b)', 'g');
      var lastIdx = 0;
      var m;
      while ((m = tokenRe.exec(textStr)) !== null) {
        if (m.index > lastIdx) {
          parentEl.appendChild(document.createTextNode(textStr.slice(lastIdx, m.index)));
        }
        var code = document.createElement('code');
        code.className = 'act-code';
        code.textContent = m[0];
        parentEl.appendChild(code);
        lastIdx = tokenRe.lastIndex;
      }
      if (lastIdx < textStr.length) {
        parentEl.appendChild(document.createTextNode(textStr.slice(lastIdx)));
      }
    }

    function classifyActLink(url, ctxLabel) {
      var u = String(url || '').toLowerCase();
      var c = String(ctxLabel || '').toLowerCase();
      if (u.indexOf('forms.gle') !== -1 || u.indexOf('docs.google.com/forms') !== -1 || c.indexOf('kumpul') !== -1) {
        return { label: '\\uD83D\\uDCE4 Kumpulkan Tugas', url: url, cls: 'act-btn act-btn-submit', kind: 'submit' };
      }
      if (c.indexOf('essay') !== -1 || u.indexOf('essay') !== -1) {
        return { label: '\\u270D\\uFE0F Kerjakan Essay', url: url, cls: 'act-btn act-btn-essay', kind: 'essay' };
      }
      if (c.indexOf('cbt') !== -1 || u.indexOf('cbt') !== -1 || c.indexOf('ujian') !== -1 || u.indexOf('ujian') !== -1) {
        return { label: '\\uD83D\\uDCDD Kerjakan CBT', url: url, cls: 'act-btn act-btn-essay', kind: 'essay' };
      }
      var mm = url.match(/modul[_-]?(\\d+)/i);
      if (mm) {
        return { label: '\\uD83D\\uDCBB Buka Modul ' + mm[1], url: url, cls: 'act-btn act-btn-module', kind: 'module' };
      }
      var lm = url.match(/lkpd[_a-z-]*?(\\d+)/i);
      if (lm) {
        return { label: '\\uD83D\\uDCBB Buka LKPD ' + lm[1], url: url, cls: 'act-btn act-btn-module', kind: 'module' };
      }
      if (u.indexOf('github.io') !== -1) {
        return { label: '\\uD83D\\uDCBB Buka Modul Praktik', url: url, cls: 'act-btn act-btn-module', kind: 'module' };
      }
      if (c.indexOf('materi') !== -1 || u.indexOf('simonmurd.com') !== -1) {
        return { label: '\\uD83D\\uDCC4 Materi Dasar', url: url, cls: 'act-btn act-btn-material', kind: 'material' };
      }
      return { label: '\\uD83D\\uDD17 Buka Tautan', url: url, cls: 'act-btn act-btn-material', kind: 'material' };
    }

    function mergeSplitKegiatanNodes(postBody) {
      var nodes = postBody.querySelectorAll('b, strong, span');
      nodes.forEach(function(el) {
        if (!el.parentNode) return;
        var txt = (el.textContent || '').replace(/\\u00A0/g, ' ').replace(/\\u200B/g, '').replace(/\\s+/g, ' ').trim();
        var isBareKeg = /^Kegiatan$/i.test(txt);
        var isNumKeg = /^Kegiatan\\s+\\d+$/i.test(txt);
        var isNumDashKeg = /^Kegiatan\\s+\\d+\\s*[-\\u2013\\u2014]$/i.test(txt);
        if (!isBareKeg && !isNumKeg && !isNumDashKeg) return;

        var host = el;
        while (
          host.parentElement &&
          host.parentElement !== postBody &&
          (host.parentElement.tagName === 'B' || host.parentElement.tagName === 'STRONG' || host.parentElement.tagName === 'SPAN')
        ) {
          var pTxt = (host.parentElement.textContent || '').replace(/\\u00A0/g, ' ').replace(/\\u200B/g, '').replace(/\\s+/g, ' ').trim();
          if (pTxt === txt) {
            host = host.parentElement;
          } else {
            break;
          }
        }

        var sib = host.nextSibling;
        while (sib && sib.nodeType === 3 && !sib.nodeValue.trim()) sib = sib.nextSibling;
        if (!sib) return;

        var sibTxt = ((sib.nodeType === 3 ? sib.nodeValue : sib.textContent) || '')
          .replace(/\\u00A0/g, ' ')
          .replace(/\\u200B/g, '')
          .replace(/\\s+/g, ' ')
          .trim();

        if (isBareKeg && /^\\d+\\s*[-\\u2013\\u2014]/.test(sibTxt)) {
          if (sib.nodeType === 3) {
            var targetSpan = host.querySelector('span') || host;
            targetSpan.textContent = 'Kegiatan ' + sibTxt;
            if (sib.parentNode) sib.parentNode.removeChild(sib);
          } else {
            var innerSpan = sib.querySelector('span') || sib;
            innerSpan.textContent = 'Kegiatan ' + sibTxt;
            if (host.parentNode) host.parentNode.removeChild(host);
          }
        } else if (isNumKeg && /^[-\\u2013\\u2014]\\s*\\S/.test(sibTxt)) {
          if (sib.nodeType === 3) {
            var targetHostSpan = host.querySelector('span') || host;
            targetHostSpan.textContent = txt + ' ' + sibTxt;
            if (sib.parentNode) sib.parentNode.removeChild(sib);
          } else {
            var innerSibSpan = sib.querySelector('span') || sib;
            innerSibSpan.textContent = txt + ' ' + sibTxt;
            if (host.parentNode) host.parentNode.removeChild(host);
          }
        } else if (isNumDashKeg && sibTxt && sibTxt.length <= 45 && !/^Kegiatan\\b/i.test(sibTxt)) {
          var cleanDashPrefix = txt.replace(/\\s*[-\\u2013\\u2014]$/, ' -');
          if (sib.nodeType === 3) {
            var targetDashSpan = host.querySelector('span') || host;
            targetDashSpan.textContent = cleanDashPrefix + ' ' + sibTxt;
            if (sib.parentNode) sib.parentNode.removeChild(sib);
          } else {
            var innerDashSpan = sib.querySelector('span') || sib;
            innerDashSpan.textContent = cleanDashPrefix + ' ' + sibTxt;
            if (host.parentNode) host.parentNode.removeChild(host);
          }
        }
      });
    }

    function parseActivityFragment(num, dateStr, frag) {
      var item = {
        id: 'kegiatan-' + num,
        number: num,
        date: dateStr,
        moduleTitle: '',
        kdText: '',
        focusText: '',
        outcomeText: '',
        bullets: [],
        notes: [],
        images: [],
        links: []
      };
      var seenUrls = {};

      frag.querySelectorAll('ins, script, .google-auto-placed, .google-anno-skip, .google-anno-sc').forEach(function(ad) {
        if (ad.parentNode) ad.parentNode.removeChild(ad);
      });

      frag.querySelectorAll('img').forEach(function(img) {
        var src = img.getAttribute('src');
        if (src) {
          item.images.push({ thumbUrl: src, fullUrl: upgradeBloggerThumbUrl(src), alt: 'Kode Kegiatan ' + num });
        }
        if (img.parentNode) img.parentNode.removeChild(img);
      });

      frag.querySelectorAll('a').forEach(function(a) {
        var href = a.getAttribute('href') || '';
        if (!href || href === '#') {
          var txtNode = document.createTextNode(a.textContent || '');
          if (a.parentNode) a.parentNode.replaceChild(txtNode, a);
        } else if (href.indexOf('googleusercontent.com') !== -1 && !(a.textContent || '').trim()) {
          if (a.parentNode) a.parentNode.removeChild(a);
        } else {
          var marker = document.createTextNode(' [[LINK|' + href + ']] ');
          if (a.parentNode) a.parentNode.replaceChild(marker, a);
        }
      });

      frag.querySelectorAll('br').forEach(function(br) {
        if (br.parentNode) br.parentNode.replaceChild(document.createTextNode('\\n'), br);
      });
      frag.querySelectorAll('div, p, h1, h2, h3, h4, li').forEach(function(blk) {
        if (blk.firstChild) {
          blk.insertBefore(document.createTextNode('\\n'), blk.firstChild);
        }
        blk.appendChild(document.createTextNode('\\n'));
      });

      var rawText = (frag.textContent || '').replace(/\\u200B/g, '').replace(/\\u00A0/g, ' ');
      var preLines = rawText.split('\\n').map(function(l) {
        return l.replace(/\\s+/g, ' ').trim();
      }).filter(Boolean);

      var lines = [];
      for (var pi = 0; pi < preLines.length; pi++) {
        var curL = preLines[pi];
        if (/^Bagian$/i.test(curL) && pi + 1 < preLines.length && /^\\d+\\s*:/.test(preLines[pi + 1])) {
          curL = curL + ' ' + preLines[pi + 1];
          pi++;
        }
        var gluedM = curL.match(/^((?:Bagian\\s+\\d+\\s*:|[A-Z]\\.\\s+)[^\\n]+?)(1\\.\\s+(?:Pertanyaan\\s*:|[A-Z])[^\\n]*)$/i);
        if (gluedM) {
          lines.push(gluedM[1].trim());
          lines.push(gluedM[2].trim());
        } else {
          lines.push(curL);
        }
      }

      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        if (!line) continue;

        if (/^Kegiatan\\s+\\d+\\s*[-\\u2013\\u2014]/i.test(line)) continue;

        var linkRe = /\\[\\[LINK\\|([^\\]]+)\\]\\]/g;
        var lm;
        var foundUrls = [];
        while ((lm = linkRe.exec(line)) !== null) {
          foundUrls.push(lm[1].trim());
        }
        var ctxText = line.replace(/\\[\\[LINK\\|[^\\]]+\\]\\]/g, '').trim();

        for (var uIdx = 0; uIdx < foundUrls.length; uIdx++) {
          var uVal = foundUrls[uIdx];
          if (!seenUrls[uVal]) {
            seenUrls[uVal] = true;
            item.links.push(classifyActLink(uVal, ctxText));
          }
        }

        var cleaned = ctxText
          .replace(/^[\\u2022\\u25CF\\u25AA\\u25E6\\-*]\\s*/, '')
          .replace(/^(\\d+)\\.\\s+\\1\\.\\s+/, '$1. ')
          .replace(/\\.:\\s*$/, '.')
          .replace(/:\\s*$/, '')
          .trim();

        if (!cleaned) continue;
        if (
          /^(?:Materi|Materi Pembahasan|Link(?:\\s+(?:kumpulkan|pengumpulan|LKPD|Tugas|Essay|CBT))?|Kerjakan Essay|Kerjakan CBT|Hasil Praktik)$/i.test(cleaned) ||
          /^\\uD83D\\uDC49\\s*Buka\\s+CBT\\b/i.test(cleaned) ||
          /^Kirim hasil screenshot ke link Google Form(?:\\s+yang disediakan)?\\.?$/i.test(cleaned)
        ) continue;

        if (!item.moduleTitle && /^(?:MODUL|Modul|Bab|Bagian)\\s*\\d+/i.test(cleaned)) {
          item.moduleTitle = cleaned;
          continue;
        }
        if (/^KD\\s*:/i.test(cleaned)) {
          item.kdText = cleaned.replace(/^KD\\s*:\\s*/i, '').trim();
          continue;
        }
        if (/^(?:\\uD83C\\uDFAF\\s*)?(?:Fokus Utama|Fokus)\\s*:/i.test(cleaned)) {
          item.focusText = cleaned.replace(/^(?:\\uD83C\\uDFAF\\s*)?(?:Fokus Utama|Fokus)\\s*:\\s*/i, '').trim();
          continue;
        }
        if (/^(?:\\uD83D\\uDEE0\\uFE0F?\\s*)?(?:Hasil Praktik)\\s*:/i.test(cleaned)) {
          var outAfter = cleaned.replace(/^(?:\\uD83D\\uDEE0\\uFE0F?\\s*)?(?:Hasil Praktik)\\s*:\\s*/i, '').trim();
          if (outAfter) item.outcomeText = outAfter;
          continue;
        }
        if (ctxText.indexOf('\\uD83D\\uDEE0') === 0) {
          item.outcomeText = ctxText.replace(/^\\uD83D\\uDEE0\\uFE0F?\\s*/, '').trim();
          continue;
        }
        if (/^(?:[\\u2022\\u25CF]|\\d+\\.\\s+)/.test(ctxText)) {
          item.bullets.push(cleaned);
          continue;
        }
        if (!item.moduleTitle && cleaned.length <= 90) {
          item.moduleTitle = cleaned;
        } else {
          item.notes.push(cleaned);
        }
      }

      if (!item.moduleTitle) item.moduleTitle = 'Pertemuan ' + num;
      return item;
    }

    function upgradePostActivities() {
      var cw = document.getElementById('content-wrapper');
      if (!cw || !cw.classList.contains('single-focus-mode')) return;

      var postBodies = document.querySelectorAll('.post-body');
      postBodies.forEach(function(postBody) {
        mergeSplitKegiatanNodes(postBody);

        var candidates = postBody.querySelectorAll('b, strong, h2, h3, h4, div, p, span');
        var headers = [];
        var seenAnchors = [];
        var kegRe = /^Kegiatan\\s+(\\d+)\\s*[-\\u2013\\u2014]\\s*(.+)$/i;

        candidates.forEach(function(el) {
          if (el.closest && el.closest('.gs-deck, .act-deck, ins')) return;
          var txt = (el.textContent || '').replace(/\\u00A0/g, ' ').replace(/\\u200B/g, '').replace(/\\s+/g, ' ').trim();
          if (!txt || txt.length > 90) return;
          var m = txt.match(kegRe);
          if (!m) return;

          var hasMatchingChild = false;
          var sub = el.querySelectorAll('b, strong, span');
          for (var si = 0; si < sub.length; si++) {
            var stxt = (sub[si].textContent || '').replace(/\\u00A0/g, ' ').replace(/\\u200B/g, '').replace(/\\s+/g, ' ').trim();
            if (kegRe.test(stxt)) { hasMatchingChild = true; break; }
          }
          if (hasMatchingChild) return;

          var anchor = el;
          while (anchor.parentElement && anchor.parentElement !== postBody) {
            var pTxt = (anchor.parentElement.textContent || '').replace(/\\u00A0/g, ' ').replace(/\\u200B/g, '').replace(/\\s+/g, ' ').trim();
            if (pTxt === txt) {
              anchor = anchor.parentElement;
            } else {
              break;
            }
          }
          if (seenAnchors.indexOf(anchor) !== -1) return;
          seenAnchors.push(anchor);
          headers.push({ anchor: anchor, num: parseInt(m[1], 10), date: m[2].trim() });
        });

        if (headers.length < 2) return;

        headers.sort(function(a, b) {
          if (a.anchor === b.anchor) return 0;
          return (a.anchor.compareDocumentPosition(b.anchor) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
        });

        var parsedItems = [];
        for (var i = 0; i < headers.length; i++) {
          var r = document.createRange();
          r.setStartBefore(headers[i].anchor);
          if (i + 1 < headers.length) {
            r.setEndBefore(headers[i + 1].anchor);
          } else {
            r.setEnd(postBody, postBody.childNodes.length);
          }
          var frag = r.cloneContents();
          var parsed = parseActivityFragment(headers[i].num, headers[i].date, frag);
          if (parsed) parsedItems.push(parsed);
        }

        if (parsedItems.length < 2) return;

        var fullRange = document.createRange();
        fullRange.setStartBefore(headers[0].anchor);
        fullRange.setEnd(postBody, postBody.childNodes.length);
        var preservedAds = [];
        postBody.querySelectorAll('ins.adsbygoogle').forEach(function(ins) {
          if (fullRange.intersectsNode(ins)) {
            preservedAds.push(ins);
          }
        });
        preservedAds.forEach(function(ad) {
          if (ad.parentNode) ad.parentNode.removeChild(ad);
        });
        fullRange.deleteContents();

        var sortedItems = parsedItems.slice().sort(function(a, b) { return b.number - a.number; });
        var newestNum = sortedItems[0].number;

        var deck = document.createElement('section');
        deck.className = 'act-deck';
        deck.setAttribute('aria-label', 'Daftar Kegiatan Belajar Terstruktur');

        var hdr = document.createElement('div');
        hdr.className = 'act-header';
        var titleWrap = document.createElement('div');
        titleWrap.className = 'act-title-wrap';
        var iconBox = document.createElement('div');
        iconBox.className = 'act-icon-box';
        iconBox.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h6M7 16h8"/></svg>';
        var tGroup = document.createElement('div');
        var hTitle = document.createElement('div');
        hTitle.className = 'act-title';
        hTitle.textContent = 'Auto Activity Cards \\u00b7 Pertemuan & Tugas';
        var hSub = document.createElement('div');
        hSub.className = 'act-subtitle';
        hSub.textContent = sortedItems.length + ' pertemuan terindeks \\u00b7 2 kegiatan terbaru terbuka otomatis';
        tGroup.appendChild(hTitle);
        tGroup.appendChild(hSub);
        titleWrap.appendChild(iconBox);
        titleWrap.appendChild(tGroup);

        var btnToggleAll = document.createElement('button');
        btnToggleAll.type = 'button';
        btnToggleAll.className = 'act-filter-btn';
        btnToggleAll.textContent = 'Buka Semua';
        hdr.appendChild(titleWrap);
        hdr.appendChild(btnToggleAll);
        deck.appendChild(hdr);

        var toolbar = document.createElement('div');
        toolbar.className = 'act-toolbar';
        var filterWrap = document.createElement('div');
        filterWrap.className = 'act-filters';

        var activeFilter = 'all';
        var searchVal = '';
        var filterDefs = [
          { id: 'all', label: 'Semua (' + sortedItems.length + ')' },
          { id: 'latest', label: '3 Terbaru' },
          { id: 'tasks', label: 'Ada Tugas' }
        ];
        var filterBtns = [];

        filterDefs.forEach(function(fd) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'act-filter-btn' + (fd.id === 'all' ? ' active' : '');
          b.textContent = fd.label;
          b.addEventListener('click', function() {
            activeFilter = fd.id;
            filterBtns.forEach(function(btnEl, idx) {
              btnEl.classList.toggle('active', filterDefs[idx].id === activeFilter);
            });
            applyActivityFilters();
          });
          filterBtns.push(b);
          filterWrap.appendChild(b);
        });

        var sWrap = document.createElement('div');
        sWrap.className = 'act-search-wrap';
        var sIcon = document.createElement('span');
        sIcon.className = 'act-search-icon';
        sIcon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
        var sInput = document.createElement('input');
        sInput.type = 'search';
        sInput.className = 'act-search';
        sInput.placeholder = 'Cari modul, materi, no...';
        sInput.setAttribute('aria-label', 'Cari kegiatan');
        sInput.addEventListener('input', function() {
          searchVal = (sInput.value || '').toLowerCase().trim();
          applyActivityFilters();
        });
        sWrap.appendChild(sIcon);
        sWrap.appendChild(sInput);

        toolbar.appendChild(filterWrap);
        toolbar.appendChild(sWrap);
        deck.appendChild(toolbar);

        var stack = document.createElement('div');
        stack.className = 'act-stack';
        var cardNodes = [];

        sortedItems.forEach(function(item, idx) {
          var card = document.createElement('div');
          var isDefaultOpen = idx < 2;
          card.className = 'act-card' + (isDefaultOpen ? ' is-open' : '');

          var headBtn = document.createElement('button');
          headBtn.type = 'button';
          headBtn.className = 'act-card-head';
          headBtn.setAttribute('aria-expanded', isDefaultOpen ? 'true' : 'false');

          var info = document.createElement('div');
          info.className = 'act-head-info';
          var badges = document.createElement('div');
          badges.className = 'act-badges';

          var numBadge = document.createElement('span');
          numBadge.className = 'act-num-badge' + (item.number === newestNum ? ' is-newest' : '');
          numBadge.textContent = 'Kegiatan ' + (item.number < 10 ? '0' + item.number : item.number);
          badges.appendChild(numBadge);

          var dateEl = document.createElement('span');
          dateEl.className = 'act-date';
          dateEl.textContent = item.date;
          badges.appendChild(dateEl);

          var hasTask = item.links.some(function(l) { return l.kind === 'submit' || l.kind === 'essay'; });
          if (hasTask) {
            var taskEl = document.createElement('span');
            taskEl.className = 'act-has-task';
            taskEl.textContent = 'Ada Tugas';
            badges.appendChild(taskEl);
          }

          var modTitleEl = document.createElement('div');
          modTitleEl.className = 'act-mod-title';
          modTitleEl.textContent = item.moduleTitle;

          info.appendChild(badges);
          info.appendChild(modTitleEl);

          var chev = document.createElement('span');
          chev.className = 'act-chevron';
          chev.textContent = '\\u25BC';

          headBtn.appendChild(info);
          headBtn.appendChild(chev);
          headBtn.addEventListener('click', function() {
            var nextOpen = !card.classList.contains('is-open');
            card.classList.toggle('is-open', nextOpen);
            headBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
          });
          card.appendChild(headBtn);

          var body = document.createElement('div');
          body.className = 'act-card-body';

          if (item.kdText) {
            var kdP = document.createElement('p');
            kdP.className = 'act-kd';
            var kdStrong = document.createElement('strong');
            kdStrong.textContent = 'Kompetensi Dasar: ';
            kdP.appendChild(kdStrong);
            kdP.appendChild(document.createTextNode(item.kdText));
            body.appendChild(kdP);
          }

          if (item.focusText) {
            var focDiv = document.createElement('div');
            focDiv.className = 'act-focus';
            var focStrong = document.createElement('strong');
            focStrong.textContent = '\\uD83C\\uDFAF Fokus Utama: ';
            focDiv.appendChild(focStrong);
            focDiv.appendChild(document.createTextNode(item.focusText));
            body.appendChild(focDiv);
          }

          if (item.bullets.length > 0) {
            var lLbl = document.createElement('div');
            lLbl.className = 'act-list-label';
            lLbl.textContent = 'Materi Pembahasan';
            body.appendChild(lLbl);

            var ul = document.createElement('ul');
            ul.className = 'act-list';
            item.bullets.forEach(function(bTxt) {
              var li = document.createElement('li');
              var numM = bTxt.match(/^(\\d+\\.)\\s+(.+)$/);
              if (numM) {
                li.className = 'act-li-num';
                var np = document.createElement('span');
                np.className = 'act-num-prefix';
                np.textContent = numM[1];
                var nBody = document.createElement('span');
                appendInlineCodeNodes(nBody, numM[2]);
                li.appendChild(np);
                li.appendChild(nBody);
              } else {
                appendInlineCodeNodes(li, bTxt);
              }
              ul.appendChild(li);
            });
            body.appendChild(ul);
          }

          if (item.notes.length > 0) {
            item.notes.forEach(function(nTxt) {
              var np = document.createElement('p');
              np.className = 'act-note';
              appendInlineCodeNodes(np, nTxt);
              body.appendChild(np);
            });
          }

          if (item.outcomeText) {
            var outDiv = document.createElement('div');
            outDiv.className = 'act-outcome';
            var outStrong = document.createElement('strong');
            outStrong.textContent = '\\uD83D\\uDEE0\\uFE0F Hasil Praktik: ';
            outDiv.appendChild(outStrong);
            outDiv.appendChild(document.createTextNode(item.outcomeText));
            body.appendChild(outDiv);
          }

          if (item.images.length > 0) {
            var mLbl = document.createElement('div');
            mLbl.className = 'act-list-label';
            mLbl.textContent = 'Referensi Kode (Ketuk untuk perbesar HD)';
            body.appendChild(mLbl);

            var mGrid = document.createElement('div');
            mGrid.className = 'act-media-grid';
            item.images.forEach(function(imgObj) {
              var mBtn = document.createElement('button');
              mBtn.type = 'button';
              mBtn.className = 'act-media-btn';
              var im = document.createElement('img');
              im.src = imgObj.thumbUrl;
              im.alt = imgObj.alt;
              im.loading = 'lazy';
              var tag = document.createElement('span');
              tag.className = 'act-media-tag';
              tag.textContent = 'Perbesar HD';
              mBtn.appendChild(im);
              mBtn.appendChild(tag);
              mBtn.addEventListener('click', function() {
                openActivityLightbox(imgObj.fullUrl, imgObj.alt);
              });
              mGrid.appendChild(mBtn);
            });
            body.appendChild(mGrid);
          }

          if (item.links.length > 0) {
            var actBar = document.createElement('div');
            actBar.className = 'act-actions';
            item.links.forEach(function(lk) {
              var aBtn = document.createElement('a');
              aBtn.className = lk.cls;
              aBtn.href = lk.url;
              aBtn.target = '_blank';
              aBtn.rel = 'noopener noreferrer';
              aBtn.textContent = lk.label + ' \\u2197';
              actBar.appendChild(aBtn);
            });
            body.appendChild(actBar);
          }

          card.appendChild(body);
          stack.appendChild(card);

          cardNodes.push({
            card: card,
            headBtn: headBtn,
            idx: idx,
            hasTask: hasTask || item.links.some(function(l) { return l.kind === 'module'; }),
            searchHaystack: ('kegiatan ' + item.number + ' ' + item.date + ' ' + item.moduleTitle + ' ' + item.focusText + ' ' + item.bullets.join(' ')).toLowerCase()
          });
        });

        deck.appendChild(stack);

        function applyActivityFilters() {
          cardNodes.forEach(function(cn) {
            var passFilter = true;
            if (activeFilter === 'latest' && cn.idx >= 3) passFilter = false;
            if (activeFilter === 'tasks' && !cn.hasTask) passFilter = false;
            if (searchVal && cn.searchHaystack.indexOf(searchVal) === -1) passFilter = false;
            cn.card.style.display = passFilter ? '' : 'none';
          });
        }

        var allOpenState = false;
        btnToggleAll.addEventListener('click', function() {
          allOpenState = !allOpenState;
          btnToggleAll.textContent = allOpenState ? 'Tutup Semua' : 'Buka Semua';
          cardNodes.forEach(function(cn) {
            if (cn.card.style.display === 'none') return;
            cn.card.classList.toggle('is-open', allOpenState);
            cn.headBtn.setAttribute('aria-expanded', allOpenState ? 'true' : 'false');
          });
        });

        postBody.appendChild(deck);
        preservedAds.forEach(function(ad) {
          postBody.appendChild(ad);
        });
      });

      document.querySelectorAll('.post-body img').forEach(function(img) {
        if (img.closest && img.closest('.act-deck')) return;
        var src = img.getAttribute('src') || '';
        if (/\\/(?:s320|w\\d+-h\\d+)\\//i.test(src) || img.naturalWidth < 600) {
          img.style.cursor = 'zoom-in';
          img.title = 'Ketuk untuk perbesar gambar resolusi tinggi';
          img.addEventListener('click', function(e) {
            e.preventDefault();
            openActivityLightbox(src, img.getAttribute('alt') || 'Pratinjau Gambar HD');
          });
        }
      });
    }

    function markActiveNavLink() {
      var curHref = (window.location && window.location.href ? window.location.href : '').toLowerCase();
      var curPath = (window.location && window.location.pathname ? window.location.pathname : '/').toLowerCase();
      var links = document.querySelectorAll('#navigated li a');
      links.forEach(function(a) {
        var href = (a.getAttribute('href') || '').toLowerCase();
        var isHomeLink = /simonmurd\\.com\\/?$/.test(href) || href === '/';
        var active = false;
        if (isHomeLink) {
          active = (curPath === '/' || curPath === '' || curPath === '/index.html') && curHref.indexOf('/search') === -1;
        } else if (href && curHref.indexOf(href.replace(/^https?:\\/\\/[^/]+/, '')) !== -1) {
          active = true;
        }
        a.classList.toggle('nav-active', active);
      });
    }

    function initCmdSearchModal() {
      var modal = document.getElementById('sm-cmd-search-modal');
      var inp = document.getElementById('sm-cmd-input');
      var btnOpen = document.getElementById('btn-cmd-search');
      var btnFooterOpen = document.getElementById('btn-footer-search');
      var btnClose = document.getElementById('sm-cmd-close');
      if (!modal) return;

      function openCmd() {
        modal.classList.add('is-open');
        if (inp) {
          setTimeout(function() { inp.focus(); inp.select(); }, 40);
        }
      }

      function closeCmd() {
        modal.classList.remove('is-open');
      }

      if (btnOpen) btnOpen.addEventListener('click', openCmd);
      if (btnFooterOpen) btnFooterOpen.addEventListener('click', openCmd);
      if (btnClose) btnClose.addEventListener('click', closeCmd);
      modal.addEventListener('click', function(e) {
        if (e.target === modal) closeCmd();
      });

      document.addEventListener('keydown', function(e) {
        var key = (e.key || '').toLowerCase();
        if ((e.ctrlKey || e.metaKey) && key === 'k') {
          e.preventDefault();
          if (modal.classList.contains('is-open')) closeCmd();
          else openCmd();
          return;
        }
        if (key === 'escape' && modal.classList.contains('is-open')) {
          closeCmd();
          return;
        }
        if (key === '/' && !modal.classList.contains('is-open')) {
          var tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
          if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
            e.preventDefault();
            openCmd();
          }
        }
      });
    }

    function enhanceArticleExperience() {
      var cw = document.getElementById('content-wrapper');
      var isFocus = cw && cw.classList.contains('single-focus-mode');
      var posts = document.querySelectorAll('.posts-feed-grid .post');

      posts.forEach(function(post) {
        var postBody = post.querySelector('.post-body');
        var readEl = post.querySelector('.post-reading-time');
        var bodyTxt = postBody ? (postBody.textContent || '').replace(/\\u200B/g, '').trim() : '';
        var wordCount = bodyTxt ? bodyTxt.split(/\\s+/).filter(Boolean).length : 0;
        var actCount = post.querySelectorAll('.act-card').length;
        var hasSheet = !!post.querySelector('.gs-deck, iframe[src*="docs.google.com/spreadsheets"]');

        if (readEl) {
          var mins = Math.max(1, Math.round(wordCount / 180));
          var parts = [mins + ' menit baca'];
          if (isFocus && actCount > 0) parts.push(actCount + ' Kegiatan');
          if (isFocus && hasSheet) parts.push('Live Sheets');
          readEl.textContent = parts.join(' \\u00b7 ');
        }

        if (!isFocus || !postBody) return;

        // 1. Breadcrumb navigation above meta
        var innerWrap = post.firstElementChild;
        if (innerWrap && !post.querySelector('.sm-breadcrumb')) {
          var catEl = post.querySelector('.post-category-text');
          var titleEl = post.querySelector('.post-title');
          var catText = (catEl ? catEl.textContent : 'Materi Kejuruan').replace(/\\s+/g, ' ').trim();
          var titleText = (titleEl ? titleEl.textContent : '').replace(/\\s+/g, ' ').trim();
          var firstLabel = post.querySelector('.post-labels-list a');

          var bc = document.createElement('nav');
          bc.className = 'sm-breadcrumb';
          bc.setAttribute('aria-label', 'Breadcrumb');

          var aHome = document.createElement('a');
          aHome.href = '/';
          aHome.textContent = 'Beranda';
          bc.appendChild(aHome);

          var sep1 = document.createElement('span');
          sep1.textContent = '\\u203A';
          bc.appendChild(sep1);

          if (firstLabel && firstLabel.getAttribute('href')) {
            var aCat = document.createElement('a');
            aCat.href = firstLabel.getAttribute('href');
            aCat.textContent = catText || 'Materi';
            bc.appendChild(aCat);
          } else {
            var spCat = document.createElement('span');
            spCat.textContent = catText || 'Materi';
            bc.appendChild(spCat);
          }

          if (titleText) {
            var sep2 = document.createElement('span');
            sep2.textContent = '\\u203A';
            bc.appendChild(sep2);
            var spCur = document.createElement('span');
            spCur.className = 'sm-breadcrumb-cur';
            spCur.textContent = titleText;
            bc.appendChild(spCur);
          }

          innerWrap.insertBefore(bc, innerWrap.firstChild);
        }

        // 2. Auto Table of Contents / Quick Jump Bar
        if (!post.querySelector('#sm-article-toc')) {
          var tocItems = [];
          var seenToc = {};
          var hNodes = postBody.querySelectorAll('.sm-article-subheading, h2, h3');
          hNodes.forEach(function(hEl, idx) {
            if (hEl.closest && hEl.closest('.act-deck, .gs-deck, .sm-kd-box, .sm-quiz-deck')) return;
            if (hEl.classList && hEl.classList.contains('sm-empty-spacer')) return;
            var t = (hEl.textContent || '').replace(/\\s+/g, ' ').trim();
            if (!t || t.length < 2 || t.length > 72) return;
            var k = t.toLowerCase();
            if (seenToc[k]) return;
            seenToc[k] = true;
            if (!hEl.id) hEl.id = 'sm-sec-' + (idx + 1);
            tocItems.push({ id: hEl.id, label: t, highlight: /^(?:Zona Aktivitas|Rangkuman|Ulangan Akhir)/i.test(t) });
          });

          var gsEl = postBody.querySelector('.gs-deck');
          if (gsEl) {
            if (!gsEl.id) gsEl.id = 'sm-sec-sheets';
            tocItems.push({ id: gsEl.id, label: 'Data Live Google Sheets', highlight: true });
          }

          var actEl = postBody.querySelector('.act-deck');
          if (actEl) {
            if (!actEl.id) actEl.id = 'sm-sec-activities';
            tocItems.push({ id: actEl.id, label: 'Daftar Kegiatan (' + actCount + ')', highlight: true });
          }

          var codeEl = postBody.querySelector('.code-frame');
          if (codeEl) {
            if (!codeEl.id) codeEl.id = 'sm-sec-code';
            tocItems.push({ id: codeEl.id, label: 'Terminal / CLI', highlight: false });
          }

          if (tocItems.length >= 2) {
            var tocBox = document.createElement('nav');
            tocBox.id = 'sm-article-toc';
            tocBox.className = 'sm-article-toc';
            tocBox.setAttribute('aria-label', 'Daftar Isi & Lompat Cepat');

            var tocHead = document.createElement('div');
            tocHead.className = 'sm-toc-head';
            tocHead.innerHTML =
              '<span class="sm-toc-title">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h10M4 18h14"/></svg>' +
                'Lompat Cepat Materi' +
              '</span>' +
              '<span class="sm-toc-count">' + tocItems.length + ' bagian</span>';
            tocBox.appendChild(tocHead);

            var tocUl = document.createElement('ul');
            tocUl.className = 'sm-toc-list';
            tocItems.slice(0, 18).forEach(function(item) {
              var li = document.createElement('li');
              var a = document.createElement('a');
              a.className = 'sm-toc-link' + (item.highlight ? ' is-highlight' : '');
              a.href = '#' + item.id;
              a.textContent = item.label;
              a.addEventListener('click', function(e) {
                var target = document.getElementById(item.id);
                if (target) {
                  e.preventDefault();
                  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              });
              li.appendChild(a);
              tocUl.appendChild(li);
            });
            tocBox.appendChild(tocUl);

            var heroCover = post.querySelector('.post-cover-visual');
            if (heroCover && heroCover.parentNode) {
              heroCover.parentNode.insertBefore(tocBox, heroCover.nextSibling);
            } else {
              postBody.parentNode.insertBefore(tocBox, postBody);
            }
          }
        }

        // 3. Article Bottom Tools (Salin Link, Bagikan WA, Cetak / PDF)
        var toolsHost = post.querySelector('#sm-article-tools');
        if (toolsHost && !toolsHost.children.length) {
          var pageUrl = window.location ? window.location.href : 'https://www.simonmurd.com/';
          var pageTitle = (post.querySelector('.post-title') ? post.querySelector('.post-title').textContent : document.title) || 'Materi TJKT SIMONMURD';
          pageTitle = pageTitle.replace(/\\s+/g, ' ').trim();

          var btnCopyLink = document.createElement('button');
          btnCopyLink.type = 'button';
          btnCopyLink.className = 'sm-tool-btn';
          btnCopyLink.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>Salin Tautan</span>';
          btnCopyLink.addEventListener('click', function() {
            if (navigator.clipboard) {
              navigator.clipboard.writeText(pageUrl).then(function() {
                var sp = btnCopyLink.querySelector('span');
                if (sp) sp.textContent = 'Tautan Disalin';
                setTimeout(function() { if (sp) sp.textContent = 'Salin Tautan'; }, 2000);
              });
            }
          });

          var waLink = document.createElement('a');
          waLink.className = 'sm-tool-btn is-wa';
          waLink.href = 'https://wa.me/?text=' + encodeURIComponent(pageTitle + '\\n' + pageUrl);
          waLink.target = '_blank';
          waLink.rel = 'noopener noreferrer';
          waLink.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/></svg><span>Bagikan WA</span>';

          var btnPrint = document.createElement('button');
          btnPrint.type = 'button';
          btnPrint.className = 'sm-tool-btn';
          btnPrint.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg><span>Cetak / PDF</span>';
          btnPrint.addEventListener('click', function() {
            window.print();
          });

          toolsHost.appendChild(btnCopyLink);
          toolsHost.appendChild(waLink);
          toolsHost.appendChild(btnPrint);
        }
      });
    }

    function parseSafeAutoSvg(svgStr) {
      if (!svgStr || typeof DOMParser === 'undefined') return null;
      try {
        var doc = new DOMParser().parseFromString(svgStr, 'image/svg+xml');
        if (doc.querySelector('parsererror')) return null;
        var root = doc.documentElement;
        if (!root || root.nodeName.toLowerCase() !== 'svg') return null;
        root.querySelectorAll('script, foreignObject, iframe, object, embed').forEach(function(bad) {
          if (bad.parentNode) bad.parentNode.removeChild(bad);
        });
        var allEls = root.querySelectorAll('*');
        allEls.forEach(function(node) {
          if (!node.attributes) return;
          for (var i = node.attributes.length - 1; i >= 0; i--) {
            var attrName = node.attributes[i].name.toLowerCase();
            if (attrName.indexOf('on') === 0) {
              node.removeAttribute(node.attributes[i].name);
            }
          }
        });
        return document.importNode(root, true);
      } catch (errSvg) {
        return null;
      }
    }

    function applyAutoSvgPayload(post, postBody, payload) {
      if (!post || !postBody || !payload || !Array.isArray(payload.replacements) || !payload.replacements.length) return;
      if (postBody.getAttribute('data-sm-auto-svg-done') === '1') return;
      postBody.setAttribute('data-sm-auto-svg-done', '1');

      var legacyImgs = [];
      postBody.querySelectorAll('img').forEach(function(im) {
        if (im.closest && im.closest('.act-deck, .gs-deck, .code-frame, .sm-ai-diagram, table')) return;
        legacyImgs.push(im);
      });

      var heroCover = post.querySelector('.post-cover-visual');
      var insertedCount = 0;

      payload.replacements.forEach(function(item) {
        if (!item || !item.svg) return;
        var svgNode = parseSafeAutoSvg(item.svg);
        if (!svgNode) return;

        var indices = Array.isArray(item.replaceImageIndices) ? item.replaceImageIndices : [];

        if (item.placement === 'hero') {
          if (heroCover) {
            heroCover.className = 'post-cover-visual is-article-hero has-ai-svg';
            heroCover.setAttribute('aria-label', item.diagramTitle || 'Cover Diagram Materi');
            heroCover.replaceChildren(svgNode);
          } else {
            var heroFig = document.createElement('figure');
            heroFig.className = 'sm-ai-diagram sm-ai-hero';
            heroFig.setAttribute('data-sm-role', 'hero');
            heroFig.setAttribute('aria-label', item.diagramTitle || 'Diagram Hero');
            heroFig.appendChild(svgNode);
            postBody.insertBefore(heroFig, postBody.firstChild);
          }

          if (payload.removeHeroImage && legacyImgs[0]) {
            hideLegacyMediaNode(legacyImgs[0]);
          }
          indices.forEach(function(n) {
            var targetImg = legacyImgs[n - 1];
            if (targetImg) hideLegacyMediaNode(targetImg);
          });
          insertedCount++;
          return;
        }

        var fig = document.createElement('figure');
        fig.className = 'sm-ai-diagram sm-ai-inline';
        fig.setAttribute('data-sm-role', 'inline');
        fig.setAttribute('aria-label', item.diagramTitle || 'Diagram Konsep');
        fig.appendChild(svgNode);
        if (item.caption) {
          var cap = document.createElement('figcaption');
          cap.className = 'sm-ai-caption';
          cap.textContent = item.caption;
          fig.appendChild(cap);
        }

        var anchorNode = null;
        for (var j = 0; j < indices.length; j++) {
          var candImg = legacyImgs[indices[j] - 1];
          if (candImg) {
            var sepWrap = candImg.closest ? candImg.closest('.separator, figure, p') : null;
            anchorNode = sepWrap && sepWrap.parentNode === postBody ? sepWrap : candImg;
            break;
          }
        }

        if (anchorNode && anchorNode.parentNode) {
          anchorNode.parentNode.insertBefore(fig, anchorNode);
        } else if (item.insertAfterHint) {
          var needle = item.insertAfterHint.replace(/\\s+/g, ' ').trim().toLowerCase().slice(0, 26);
          var candidateBlocks = postBody.querySelectorAll('h2, h3, .sm-article-subheading, p, div');
          var matchedBlock = null;
          candidateBlocks.forEach(function(blk) {
            if (matchedBlock) return;
            if (blk.closest && blk.closest('.sm-ai-diagram, .act-deck, .gs-deck')) return;
            var txt = (blk.textContent || '').replace(/\\s+/g, ' ').trim().toLowerCase();
            if (needle && txt.indexOf(needle) !== -1) matchedBlock = blk;
          });
          if (matchedBlock && matchedBlock.parentNode) {
            matchedBlock.parentNode.insertBefore(fig, matchedBlock.nextSibling);
          } else {
            postBody.appendChild(fig);
          }
        } else {
          postBody.appendChild(fig);
        }

        indices.forEach(function(n) {
          var targetImg = legacyImgs[n - 1];
          if (targetImg) hideLegacyMediaNode(targetImg);
        });
        insertedCount++;
      });

      if (insertedCount > 0) {
        suppressLeadingLegacyHero(postBody);
        formatArticleProse(postBody);
        initSvgZoomHandlers(post);
      }
    }

    function initAutoSvgEngine() {
      var cw = document.getElementById('content-wrapper');
      var isFocus = cw && cw.classList.contains('single-focus-mode');
      var metaEl = document.querySelector('meta[name="sm-auto-svg-api"]');
      var metaApi = metaEl ? (metaEl.getAttribute('content') || '').trim() : '';

      document.querySelectorAll('.posts-feed-grid .post').forEach(function(post) {
        var postBody = post.querySelector('.post-body');
        if (!postBody) return;
        var marker = postBody.querySelector('.sm-auto-svg');
        if (!marker && !isFocus) return;
        if (!marker && !metaApi) return;

        var apiUrl = ((marker ? marker.getAttribute('data-api') : '') || metaApi || '').trim().replace(/:\\/\\/ais-dev-/i, '://ais-pre-');
        if (!apiUrl || !/^https?:\\/\\//i.test(apiUrl) || apiUrl.indexOf('URL_SERVER') !== -1) return;

        var scope = ((marker ? marker.getAttribute('data-scope') : '') || 'replace-consolidated').trim();
        var cleanProseAttr = marker ? marker.getAttribute('data-clean-prose') : 'true';
        if (cleanProseAttr !== 'false') {
          formatArticleProse(postBody);
        }

        var rawHref = (window.location && window.location.href ? window.location.href : '').split('#')[0].split('?')[0];
        if (!rawHref) return;

        var storageKey = 'sm_auto_svg_v1_' + scope + '_' + rawHref;
        try {
          var cachedStr = window.localStorage ? window.localStorage.getItem(storageKey) : null;
          if (cachedStr) {
            var cachedObj = JSON.parse(cachedStr);
            if (cachedObj && cachedObj.savedAt && (Date.now() - cachedObj.savedAt) < 604800000 && Array.isArray(cachedObj.replacements) && cachedObj.replacements.length) {
              applyAutoSvgPayload(post, postBody, cachedObj);
              return;
            }
          }
        } catch (errLsRead) {}

        if (typeof fetch !== 'function') return;
        fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ postUrl: rawHref, scope: scope })
        })
          .then(function(resp) { return resp.ok ? resp.json() : null; })
          .then(function(data) {
            if (!data || !data.ok || !Array.isArray(data.replacements) || !data.replacements.length) return;
            try {
              if (window.localStorage) {
                window.localStorage.setItem(storageKey, JSON.stringify({
                  savedAt: Date.now(),
                  removeHeroImage: Boolean(data.removeHeroImage),
                  replacements: data.replacements
                }));
              }
            } catch (errLsWrite) {}
            applyAutoSvgPayload(post, postBody, data);
          })
          .catch(function() {});
      });
    }

    function formatFeedDateId(isoStr) {
      if (!isoStr) return 'Terbaru';
      try {
        var d = new Date(isoStr);
        if (isNaN(d.getTime())) return 'Terbaru';
        var months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
      } catch (eDt) {
        return 'Terbaru';
      }
    }

    function normalizePostPathKey(rawUrl) {
      try {
        var u = new URL(String(rawUrl || ''), window.location ? window.location.origin : 'https://www.simonmurd.com');
        return (u.pathname || '/').replace(/\\/+$/, '').toLowerCase() || '/';
      } catch (ePath) {
        return String(rawUrl || '').split('?')[0].split('#')[0].replace(/\\/+$/, '').toLowerCase();
      }
    }

    function buildHydratedPostCard(entry) {
      var titleText = entry && entry.title && entry.title.$t ? String(entry.title.$t).trim() : 'Materi TJKT';
      var links = entry && Array.isArray(entry.link) ? entry.link : [];
      var altUrl = '#';
      for (var i = 0; i < links.length; i++) {
        if (links[i] && links[i].rel === 'alternate' && links[i].href) {
          altUrl = links[i].href;
          break;
        }
      }
      var cats = entry && Array.isArray(entry.category) ? entry.category : [];
      var catNames = cats.map(function(c) { return c && c.term ? String(c.term).trim() : ''; }).filter(Boolean);
      var primaryCat = catNames.length ? catNames[catNames.length - 1] : 'Materi Kejuruan';
      var rawSummary = entry && entry.summary && entry.summary.$t ? String(entry.summary.$t) : '';
      var cleanSummary = rawSummary.replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim();
      if (cleanSummary.length > 210) {
        cleanSummary = cleanSummary.slice(0, 207).replace(/\\s+\\S*$/, '') + '...';
      }
      if (!cleanSummary) cleanSummary = titleText;

      var article = document.createElement('article');
      article.className = 'post';
      article.setAttribute('itemscope', 'itemscope');
      article.setAttribute('itemtype', 'https://schema.org/BlogPosting');

      var topWrap = document.createElement('div');

      var metaTop = document.createElement('div');
      metaTop.className = 'post-meta-top';

      var spCat = document.createElement('span');
      spCat.className = 'post-category-text';
      spCat.textContent = primaryCat;
      metaTop.appendChild(spCat);

      var sep1 = document.createElement('span');
      sep1.textContent = '\\u00b7';
      metaTop.appendChild(sep1);

      var spDate = document.createElement('span');
      spDate.className = 'post-date';
      spDate.textContent = formatFeedDateId(entry && entry.published ? entry.published.$t : '');
      metaTop.appendChild(spDate);

      var sep2 = document.createElement('span');
      sep2.textContent = '\\u00b7';
      metaTop.appendChild(sep2);

      var spRead = document.createElement('span');
      spRead.className = 'post-reading-time';
      spRead.textContent = '5 menit baca';
      metaTop.appendChild(spRead);

      topWrap.appendChild(metaTop);

      var h2 = document.createElement('h2');
      h2.className = 'post-title';
      h2.setAttribute('itemprop', 'headline');
      var aTitle = document.createElement('a');
      aTitle.href = altUrl;
      aTitle.setAttribute('itemprop', 'url');
      aTitle.textContent = titleText;
      h2.appendChild(aTitle);
      topWrap.appendChild(h2);

      var bodyDiv = document.createElement('div');
      bodyDiv.className = 'post-body';
      bodyDiv.setAttribute('itemprop', 'articleBody');
      var pSnip = document.createElement('p');
      pSnip.textContent = cleanSummary;
      bodyDiv.appendChild(pSnip);
      topWrap.appendChild(bodyDiv);

      article.appendChild(topWrap);

      var footer = document.createElement('footer');
      footer.className = 'post-footer';

      var labelsDiv = document.createElement('div');
      labelsDiv.className = 'post-labels-list';
      catNames.forEach(function(cName) {
        var aLbl = document.createElement('a');
        aLbl.className = 'post-label-tag';
        aLbl.href = '/search/label/' + encodeURIComponent(cName);
        aLbl.textContent = '#' + cName;
        labelsDiv.appendChild(aLbl);
      });
      footer.appendChild(labelsDiv);

      var aMore = document.createElement('a');
      aMore.className = 'post-readmore';
      aMore.href = altUrl;
      aMore.style.cssText = 'font-weight:700; font-size:13.5px; display:inline-flex; align-items:center; gap:4px;';
      aMore.textContent = 'Buka Materi \\u2192';
      footer.appendChild(aMore);

      article.appendChild(footer);
      return article;
    }

    function hydrateEightPostFeed(onHydrated) {
      var cw = document.getElementById('content-wrapper');
      if (cw && cw.classList.contains('single-focus-mode')) return;
      var grid = document.querySelector('.posts-feed-grid');
      if (!grid || typeof fetch !== 'function') return;

      var targetCount = parseInt(grid.getAttribute('data-home-post-standard') || '8', 10) || 8;
      var existingCards = grid.querySelectorAll('.post');
      var olderLink = document.querySelector('.blog-pager-older-link');
      if (!existingCards.length || existingCards.length >= targetCount || !olderLink) return;

      var searchStr = (window.location && window.location.search) ? window.location.search : '';
      var params = typeof URLSearchParams !== 'undefined' ? new URLSearchParams(searchStr) : null;
      if (params && params.get('q')) return;

      var pathName = (window.location && window.location.pathname) ? window.location.pathname : '/';
      var labelMatch = pathName.match(/^\\/search\\/label\\/([^/?#]+)/i);
      var feedBase = labelMatch ? ('/feeds/posts/summary/-/' + labelMatch[1]) : '/feeds/posts/summary';
      var updatedMaxParam = params ? (params.get('updated-max') || '') : '';
      var fetchCount = targetCount + 6;
      var feedUrl = feedBase + '?alt=json&max-results=' + fetchCount +
        (updatedMaxParam ? ('&published-max=' + encodeURIComponent(updatedMaxParam)) : '');

      var seenPaths = {};
      var seenTitles = {};
      existingCards.forEach(function(card) {
        var linkEl = card.querySelector('.post-title a');
        if (linkEl && linkEl.getAttribute('href')) {
          seenPaths[normalizePostPathKey(linkEl.getAttribute('href'))] = true;
        }
        var tTxt = (linkEl ? linkEl.textContent : '') || '';
        var tNorm = tTxt.replace(/\\s+/g, ' ').trim().toLowerCase();
        if (tNorm) seenTitles[tNorm] = true;
      });

      fetch(feedUrl, { credentials: 'same-origin' })
        .then(function(res) { return res.ok ? res.json() : null; })
        .then(function(data) {
          var entries = data && data.feed && Array.isArray(data.feed.entry) ? data.feed.entry : [];
          if (!entries.length) return;

          var totalCards = existingCards.length;
          var addedCount = 0;
          var lastShownPublished = '';
          var hasMoreAfter = false;

          for (var i = 0; i < entries.length; i++) {
            var entry = entries[i];
            if (!entry) continue;
            var links = Array.isArray(entry.link) ? entry.link : [];
            var entryHref = '';
            for (var li = 0; li < links.length; li++) {
              if (links[li] && links[li].rel === 'alternate' && links[li].href) {
                entryHref = links[li].href;
                break;
              }
            }
            var entryPath = normalizePostPathKey(entryHref);
            var entryTitle = (entry.title && entry.title.$t ? String(entry.title.$t) : '').replace(/\\s+/g, ' ').trim().toLowerCase();
            var alreadyShown = (entryPath && seenPaths[entryPath]) || (entryTitle && seenTitles[entryTitle]);
            if (alreadyShown) {
              if (entry.published && entry.published.$t) {
                lastShownPublished = entry.published.$t;
              }
              continue;
            }

            if (totalCards < targetCount) {
              var newCard = buildHydratedPostCard(entry);
              grid.appendChild(newCard);
              if (entryPath) seenPaths[entryPath] = true;
              if (entryTitle) seenTitles[entryTitle] = true;
              totalCards++;
              addedCount++;
              if (entry.published && entry.published.$t) {
                lastShownPublished = entry.published.$t;
              }
            } else {
              hasMoreAfter = true;
              break;
            }
          }

          if (addedCount > 0) {
            if (hasMoreAfter && lastShownPublished) {
              var nextUpdatedMax = lastShownPublished
                .replace(/\\.\\d+([+-]\\d{2}:\\d{2}|Z)$/, '$1')
                .replace(/Z$/, '+00:00');
              var pagerBase = labelMatch ? ('/search/label/' + labelMatch[1]) : '/search';
              olderLink.setAttribute('href', pagerBase + '?updated-max=' + encodeURIComponent(nextUpdatedMax) + '&max-results=' + targetCount);
            } else if (!hasMoreAfter) {
              olderLink.style.display = 'none';
            }
            if (typeof onHydrated === 'function') onHydrated();
          }
        })
        .catch(function() {});
    }

    markActiveNavLink();
    initCmdSearchModal();
    upgradePostGoogleSheets();
    upgradePostActivities();
    upgradeFeedBentoCards();
    formatArticleProse();
    hydrateEightPostFeed(function() {
      upgradeFeedBentoCards();
      formatArticleProse();
      enhanceArticleExperience();
    });
    document.querySelectorAll('.posts-feed-grid .post').forEach(function(p) {
      var pb = p.querySelector('.post-body');
      var cwCheck = document.getElementById('content-wrapper');
      if (pb && cwCheck && cwCheck.classList.contains('single-focus-mode')) {
        upgradeKdCallout(p, pb);
        upgradeInteractiveMcqQuiz(pb);
        initSvgZoomHandlers(p);
      }
    });
    initAutoSvgEngine();
    enhanceArticleExperience();

    // Remove stray inline AdSense auto-annotation chips inside article prose/cards without touching real ad slots
    (function suppressInlineAnnoChips() {
      function cleanChips(root) {
        if (!root || !root.querySelectorAll) return;
        root.querySelectorAll('.google-anno-sc').forEach(function(chip) {
          chip.style.setProperty('display', 'none', 'important');
        });
      }
      document.querySelectorAll('.post-body').forEach(function(pb) {
        cleanChips(pb);
        if (typeof MutationObserver !== 'undefined') {
          var obs = new MutationObserver(function() { cleanChips(pb); });
          obs.observe(pb, { childList: true, subtree: true });
        }
      });
    })();

    // Reading Progress Indicator
    window.addEventListener('scroll', function() {
      var progressBar = document.getElementById('reading-progress');
      if (progressBar) {
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var scrolled = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
        progressBar.style.width = Math.min(100, Math.max(0, scrolled)) + '%';
      }
    });
  });
  //]]></script>

</body>
</html>`;

export const OPTIMIZED_SIDEBAR_SNIPPET = `<!-- KODE WIDGET SIDEBAR RESPONSIF & ACCORDION UNTUK BLOGGER -->
<div class='sidebar-card'>
  <h3 class='sidebar-title'>
    <span>Kategori &amp; Kurikulum Merdeka</span>
    <span style='font-size:11px; font-weight:600; color:var(--accent-blue);'>SMK TJKT</span>
  </h3>

  <div class='curriculum-accordion'>
    <!-- Fase E (Kelas X) -->
    <div class='curriculum-accordion-item active'>
      <button class='accordion-header-btn' type='button'>
        <span>📘 Fase E (Kelas X TJKT)</span>
        <span class='accordion-icon'>&#9654;</span>
      </button>
      <div class='accordion-content-panel'>
        <ul class='curriculum-sublinks'>
          <li><a href='https://www.simonmurd.com/search/label/Dasar%20Dasar%20Kejuruan%20rev%202025'>0. Dasar Kejuruan Rev 2025</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Komputer%20dan%20Jaringan%20Dasar'>Komputer &amp; Jaringan Dasar</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Pemrograman%20Dasar'>Pemrograman Dasar</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Sistem%20Komputer'>Sistem Komputer</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Desain%20Grafis'>Desain Grafis</a></li>
        </ul>
      </div>
    </div>

    <!-- Fase F XI (Kelas XI) -->
    <div class='curriculum-accordion-item'>
      <button class='accordion-header-btn' type='button'>
        <span>📗 Fase F (Kelas XI TJKT)</span>
        <span class='accordion-icon'>&#9654;</span>
      </button>
      <div class='accordion-content-panel'>
        <ul class='curriculum-sublinks'>
          <li><a href='https://www.simonmurd.com/search/label/Perencanaan%20dan%20Pengalamatan%20Jaringan'>1. Perencanaan &amp; Pengalamatan</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Teknologi%20Jaringan%20Kabel%20dan%20Nirkabel'>2. Jaringan Kabel &amp; Nirkabel</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Keamanan%20Jaringan'>3. Keamanan Jaringan XI</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Administrasi%20Sistem%20Jaringan%20XI'>Administrasi Sistem Jaringan XI</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Pemrograman%20Web%20XI'>Pemrograman Web XI</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Teknologi%20Layanan%20Jaringan%20XI'>Teknologi Layanan Jaringan XI</a></li>
          <li><a href='https://www.simonmurd.com/search/label/PKWU%20XI'>PKWU XI</a></li>
        </ul>
      </div>
    </div>

    <!-- Fase F XII (Kelas XII) -->
    <div class='curriculum-accordion-item'>
      <button class='accordion-header-btn' type='button'>
        <span>📙 Fase F (Kelas XII TJKT)</span>
        <span class='accordion-icon'>&#9654;</span>
      </button>
      <div class='accordion-content-panel'>
        <ul class='curriculum-sublinks'>
          <li><a href='https://www.simonmurd.com/search/label/Konfigurasi%20Perangkat%20Jaringan'>4. Konfigurasi Perangkat Jaringan</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Administrasi%20Sistem%20Jaringan'>5. Administrasi Sistem Jaringan</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Administrasi%20Insfrastruktur%20Jaringan%20XII'>Administrasi Infrastruktur XII</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Teknologi%20Layanan%20Jaringan%20XII'>Teknologi Layanan Jaringan XII</a></li>
          <li><a href='https://www.simonmurd.com/search/label/PKWU%20XII'>PKWU XII</a></li>
          <li><a href='https://www.simonmurd.com/search/label/Cisco%20Packet%20Tracer'>Cisco Packet Tracer Lab</a></li>
        </ul>
      </div>
    </div>

    <!-- Absen & Modul -->
    <div class='curriculum-accordion-item'>
      <button class='accordion-header-btn' type='button'>
        <span>📋 Absensi &amp; Kurikulum</span>
        <span class='accordion-icon'>&#9654;</span>
      </button>
      <div class='accordion-content-panel'>
        <ul class='curriculum-sublinks'>
          <li><a href='https://www.simonmurd.com/search/label/Absen'>Absensi Digital Siswa</a></li>
          <li><a href='https://www.simonmurd.com/search/label/KURIKULUM'>Dokumen &amp; Modul Ajar</a></li>
          <li><a href='https://www.simonmurd.com/search/label/UKK'>Persiapan Uji Kompetensi (UKK)</a></li>
        </ul>
      </div>
    </div>
  </div>
</div>`;

export const SEO_HEAD_SNIPPET = `<!-- POTONGAN KODE SEO & SCHEMA.ORG UNTUK <HEAD> BLOGGER -->
<meta charset='utf-8'/>
<meta content='width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes' name='viewport'/>

<!-- Dynamic SEO Title -->
<b:if cond='data:blog.pageType == &quot;index&quot;'>
  <title><data:blog.pageTitle/> | Edukasi TJKT, Jaringan &amp; Pemrograman</title>
<b:else/>
  <b:if cond='data:blog.pageType == &quot;error_page&quot;'>
    <title>404: Halaman Tidak Ditemukan - <data:blog.title/></title>
  <b:else/>
    <title><data:blog.pageName/> - <data:blog.title/></title>
  </b:if>
</b:if>

<!-- Dynamic Meta Description -->
<b:if cond='data:blog.metaDescription'>
  <meta expr:content='data:blog.metaDescription' name='description'/>
<b:else/>
  <b:if cond='data:blog.pageType == &quot;item&quot;'>
    <meta expr:content='data:blog.pageName + &quot; — Materi Kurikulum Merdeka TJKT &amp; Koding SMK lengkap dengan diagram visual dan latihan soal di SIMONMURD.COM.&quot;' name='description'/>
  <b:else/>
    <meta expr:content='data:blog.pageTitle + &quot; - Portal Edukasi Kurikulum Merdeka TJKT, Pemrograman Web, Cisco, dan Presensi Siswa SMK bersama Simon Murdani Yusuf.&quot;' name='description'/>
  </b:if>
</b:if>
<meta content='Simon Murdani Yusuf' name='author'/>
<meta content='index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' name='robots'/>
<link expr:href='data:blog.canonicalUrl' rel='canonical'/>

<!-- OpenGraph & Twitter Cards -->
<meta content='id_ID' property='og:locale'/>
<meta expr:content='data:blog.title' property='og:site_name'/>
<meta expr:content='data:blog.pageTitle' property='og:title'/>
<b:if cond='data:blog.metaDescription'>
  <meta expr:content='data:blog.metaDescription' property='og:description'/>
<b:else/>
  <meta expr:content='data:blog.pageName + &quot; — Materi Kurikulum Merdeka TJKT &amp; Koding SMK di SIMONMURD.COM.&quot;' property='og:description'/>
</b:if>
<b:if cond='data:blog.pageType == &quot;item&quot;'>
  <meta content='article' property='og:type'/>
<b:else/>
  <meta content='website' property='og:type'/>
</b:if>
<meta expr:content='data:blog.canonicalUrl' property='og:url'/>
<b:if cond='data:blog.postImageUrl'>
  <meta expr:content='data:blog.postImageUrl' property='og:image'/>
  <meta expr:content='data:blog.postImageUrl' name='twitter:image'/>
  <meta content='summary_large_image' name='twitter:card'/>
<b:else/>
  <meta content='https://www.simonmurd.com/favicon.ico' property='og:image'/>
  <meta content='https://www.simonmurd.com/favicon.ico' name='twitter:image'/>
  <meta content='summary' name='twitter:card'/>
</b:if>
<meta expr:content='data:blog.pageTitle' name='twitter:title'/>
<b:if cond='data:blog.metaDescription'>
  <meta expr:content='data:blog.metaDescription' name='twitter:description'/>
<b:else/>
  <meta expr:content='data:blog.pageName + &quot; — Materi Kurikulum Merdeka TJKT &amp; Koding SMK di SIMONMURD.COM.&quot;' name='twitter:description'/>
</b:if>

<!-- Speed Optimization (Preconnect) -->
<link href='//fonts.googleapis.com' rel='dns-prefetch'/>
<link href='//fonts.gstatic.com' rel='dns-prefetch'/>
<link href='https://fonts.googleapis.com' rel='preconnect'/>
<link crossorigin='anonymous' href='https://fonts.gstatic.com' rel='preconnect'/>
<link href='https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&amp;family=Plus+Jakarta+Sans:wght@400;500;600;700;800&amp;display=swap' rel='stylesheet'/>

<!-- Schema.org JSON-LD -->
<script type='application/ld+json'>
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "url": "https://www.simonmurd.com/",
  "name": "SIMONMURD.COM",
  "description": "Portal Pembelajaran TJKT, Kurikulum Merdeka dan Pemrograman SMK",
  "potentialAction": {
    "@type": "SearchAction",
    "target": "https://www.simonmurd.com/search?q={search_term_string}",
    "query-input": "required name=search_term_string"
  }
}
</script>
<b:if cond='data:blog.pageType == &quot;item&quot;'>
<script type='application/ld+json'>
{
  &quot;@context&quot;: &quot;https://schema.org&quot;,
  &quot;@type&quot;: [&quot;BlogPosting&quot;, &quot;LearningResource&quot;],
  &quot;mainEntityOfPage&quot;: &quot;<data:blog.canonicalUrl/>&quot;,
  &quot;url&quot;: &quot;<data:blog.canonicalUrl/>&quot;,
  &quot;headline&quot;: &quot;<data:blog.pageName/>&quot;,
  &quot;inLanguage&quot;: &quot;id-ID&quot;,
  &quot;author&quot;: {
    &quot;@type&quot;: &quot;Person&quot;,
    &quot;name&quot;: &quot;Simon Murdani Yusuf&quot;
  },
  &quot;publisher&quot;: {
    &quot;@type&quot;: &quot;Organization&quot;,
    &quot;name&quot;: &quot;SIMONMURD.COM&quot;
  }
}
</script>
</b:if>`;

