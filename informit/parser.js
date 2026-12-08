#!/usr/bin/env node

'use strict';
const Parser = require('../.lib/parser.js');

/**
 * Recognizes the accesses to the platform Informit
 * @param  {Object} parsedUrl an object representing the URL to analyze
 *                            main attributes: pathname, query, hostname
 * @param  {Object} ec        an object representing the EC whose URL is being analyzed
 * @return {Object} the result
 */
module.exports = new Parser(function analyseEC(parsedUrl, ec) {
  let result = {};
  let path   = parsedUrl.pathname;
  let param  = parsedUrl.query || {};

  // use console.error for debuging
  // console.error(parsedUrl);

  let match;

  if ((match = /^\/doi\/(epdf|pdf)\/(10\.\d{4,9}\/[-._;():A-Z0-9]+)$/i.exec(path)) !== null) {
    // https://search.informit.org/doi/epdf/10.3316/informit.273886063150734
    // https://search.informit.org/doi/pdf/10.3316/informit.963323057808876?download=true
    result.rtype  = 'ARTICLE';
    result.mime   = 'PDF';
    result.unitid = match[2];
    result.doi    = match[2];

  } else if ((match = /^\/doi\/abs\/(10\.\d{4,9}\/[-._;():A-Z0-9]+)$/i.exec(path)) !== null) {
    // https://search.informit.org/doi/abs/10.3316/informit.468632192551306
    result.rtype  = 'ABS';
    result.mime   = 'HTML';
    result.unitid = match[1];
    result.doi    = match[1];

  } else if ((match = /^\/doi\/book\/(10\.\d{4,9}\/[-._;():A-Z0-9]+)$/i.exec(path)) !== null) {
    // https://search.informit.org/doi/book/10.3316/informit.9780645938128
    result.rtype  = 'BOOK';
    result.mime   = 'HTML';
    result.unitid = match[1];
    result.doi    = match[1];

    let isbn = /\.(97[89]\d{10})$/.exec(match[1]);
    if (isbn) {
      result.print_identifier = isbn[1];
    }

  } else if ((match = /^\/doi\/(?:full\/)?(10\.\d{4,9}\/[-._;():A-Z0-9]+)$/i.exec(path)) !== null) {
    // https://search.informit.org/doi/10.3316/informit.273886063150734
    // https://search.informit.org/doi/full/10.3316/informit.058216681428058
    result.rtype  = 'ARTICLE';
    result.mime   = 'HTML';
    result.unitid = match[1];
    result.doi    = match[1];

  } else if ((match = /^\/toc\/(10\.\d{4,9}\/([a-z0-9]+)\.(\d{4})_n(\d+))$/i.exec(path)) !== null) {
    // https://search.informit.org/toc/10.3316/LJSLAW.2026_n016
    result.rtype            = 'TOC';
    result.mime             = 'HTML';
    result.unitid           = match[1];
    result.title_id         = match[2].toLowerCase();
    result.publication_date = match[3];
    result.issue            = String(parseInt(match[4], 10));

  } else if ((match = /^\/toc\/([a-z0-9]+)\/(\d+)\/(\d+)$/i.exec(path)) !== null) {
    // https://search.informit.org/toc/pralit/31/3
    result.rtype    = 'TOC';
    result.mime     = 'HTML';
    result.unitid   = `${match[1]}/${match[2]}/${match[3]}`;
    result.title_id = match[1].toLowerCase();
    result.vol      = match[2];
    result.issue    = match[3];

  } else if ((match = /^\/journal\/([a-z0-9]+)$/i.exec(path)) !== null) {
    // https://search.informit.org/journal/pralit
    result.rtype    = 'TOC';
    result.mime     = 'HTML';
    result.unitid   = match[1];
    result.title_id = match[1].toLowerCase();

  } else if (/^\/action\/doSearch$/i.test(path)) {
    // https://search.informit.org/action/doSearch?AllField=brazil&ConceptID=
    // https://search.informit.org/action/doSearch?countTerms=true&SeriesKey=evechi&content=articlesChapters&Issue=4&Volume=16&AllField=Indigenous+Education++The+Challenge+of+Change&quickLinkJournal=evechi&appendWebsiteFilter=false
    result.rtype = 'SEARCH';
    result.mime  = 'HTML';
    if (param.SeriesKey) {
      result.title_id = param.SeriesKey.toLowerCase();
    }
  }

  return result;
});
