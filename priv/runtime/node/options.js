const { chromium, webkit, firefox } = require('playwright-extra');

const baseHTTPHeaders = {
  'Accept-Language': 'en-US,en;q=0.9',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
  'Connection': 'keep-alive',
  'Upgrade-Insecure-Requests': '1',
};

const stealth = require('puppeteer-extra-plugin-stealth')()

const useStealth = async (browser, activated, headless) => {
  const opts = headless ? { headless: true } : {}

  if (activated) {
    browser.use(stealth)
    return browser.launch(opts)
  } else {
    return browser.launch(opts)
  }
}

const getBrowser = async (type, stealth = true, headless = true) => {
  switch (type) {
    case 'webkit':
      return useStealth(webkit, stealth, headless)

    case 'firefox':
      return useStealth(firefox, stealth, headless)

    default:
      return useStealth(chromium, stealth, headless)
  }
}

const delay = ms => new Promise(resolve => setTimeout(resolve, ms))

module.exports = { baseHTTPHeaders, getBrowser, delay };

