// Keep model identity, two-line labels and colors consistent across benchmarks.
export const models = {
  'gpt-6.3-astra-max':       { name: 'GPT-6.3',  variant: 'Astra Max',  logo: 'openai',    color: '#222833' },
  'gpt-6.3-astra-high':      { name: 'GPT-6.3',  variant: 'Astra High', logo: 'openai',    color: '#373e49' },
  'gpt-6.2-astra':           { name: 'GPT-6.2',  variant: 'Astra',      logo: 'openai',    color: '#101010' },
  'gpt-6.2-sol':             { name: 'GPT-6.2',  variant: 'Sol',        logo: 'openai',    color: '#48484a' },
  'gpt-6.1-terra':           { name: 'GPT-6.1',  variant: 'Terra',      logo: 'openai',    color: '#a2a2a6' },
  'gpt-6.1-sol':             { name: 'GPT-6.1',  variant: 'Sol',        logo: 'openai',    color: '#72767e' },
  'gpt-6-astra':             { name: 'GPT-6',    variant: 'Astra',      logo: 'openai',    color: '#60636b' },
  'gpt-6-luna':              { name: 'GPT-6',    variant: 'Luna',       logo: 'openai',    color: '#707074' },
  'gemini-4-neon':           { name: 'Gemini 4', variant: 'Neon',       logo: 'google',    color: '#137645' },
  'gemini-4-carbon':         { name: 'Gemini 4', variant: 'Carbon',     logo: 'google',    color: '#279762' },
  'gemini-4-hydrogen':       { name: 'Gemini 4', variant: 'Hydrogen',   logo: 'google',    color: '#40ae75' },
  'gemini-helium':           { name: 'Gemini',   variant: 'Helium',     logo: 'google',    color: '#328c74' },
  'coze-2.2-turbo':          { name: 'Coze',     variant: '2.2 Turbo',  logo: 'bytedance', color: '#08778c' },
  'seed-2.2-turbo':          { name: 'Seed',     variant: '2.2 Turbo',  logo: 'bytedance', color: '#42bbc9' },
  'deepseek-v4.1-flash-1214': { name: 'DS V4.1', variant: 'Flash-1214', logo: 'deepseek', color: '#3b40ba' },
  'kimi-k3.1-pro':           { name: 'Kimi',     variant: 'K3.1 Pro',   logo: 'kimi',      color: '#1d67bf' },
  'kimi-k3.1':               { name: 'Kimi',     variant: 'K3.1',       logo: 'kimi',      color: '#1d67bf' },
  'minimax-m4':              { name: 'MiniMax',  variant: 'M4',         logo: 'minimax',   color: '#cd214b' },
  'qwen4-max':               { name: 'Qwen4',    variant: 'Max',        logo: 'qwen',      color: '#f48632' },
  'hy4':                     { name: 'Tencent',  variant: 'HY4',        logo: 'hunyuan',   color: '#199fe6' },
  'grok-4.7':                { name: 'Grok',     variant: '4.7',        logo: 'grok',      color: '#545575' }
};

export const benchmarks = {
  PixelBench: {
    metrics: [
      { key: 't2p', label: 'Text-to-Pixel', count: '300 prompts', digits: 2 },
      { key: 'i2p', label: 'Image-to-Pixel', count: '300 images', digits: 1 },
      { key: 'accuracy', label: 'Understanding', count: '600 questions', digits: 2, unit: '%' }
    ],
    // December 2026 rerun: published aggregates are fixed, not rescaled per view.
    // Only complete tracks are listed. An omitted score is different from zero.
    scores: {
      'gemini-4-neon':            { t2p: 86.27, i2p: 88.5, accuracy: 70.33 },
      'gpt-6.2-astra':            { t2p: 86.13, i2p: 85.8, accuracy: 74.83 },
      'gpt-6.2-sol':              { t2p: 83.75, i2p: 75.9, accuracy: 53.00 },
      'gpt-6.1-terra':            { t2p: 81.32, i2p: 56.2, accuracy: 44.50 },
      'gemini-helium':            { t2p: 81.31, i2p: 52.1, accuracy: 57.00 },
      'gemini-4-hydrogen':        { t2p: 78.94, i2p: 70.4, accuracy: 45.17 },
      'coze-2.2-turbo':           { t2p: 41.98, i2p: 27.1, accuracy: 21.50 },
      'seed-2.2-turbo':           { t2p: 38.29, i2p: 24.3, accuracy: 20.83 },
      'qwen4-max':                { t2p: 35.02, i2p: 8.5,  accuracy: 26.33 },
      'kimi-k3.1-pro':            { t2p: 30.84, i2p: 19.0, accuracy: 27.17 },
      'deepseek-v4.1-flash-1214': { t2p: 26.59, i2p: 18.3, accuracy: 13.50 },
      'hy4':                      { t2p: 23.69, i2p: 0.0,  accuracy: 20.17 },
      'gpt-6-luna':               { t2p: 18.86, i2p: 14.8, accuracy: 15.50 },
      'minimax-m4':               {                        accuracy: 12.83 }
    }
  },
  HorizonVideo: {
    metrics: [
      { key: 'fgs', label: 'Fine-grained score', count: '53 videos', digits: 1, unit: '%' },
      { key: 'rate', label: 'Pass rate', count: '53 videos', digits: 1, unit: '%' }
    ],
    // Agent results in percentage points. Max and High are distinct configurations.
    scores: {
      'gpt-6.3-astra-max':  { fgs: 84.7, rate: 60.4 },
      'gpt-6.3-astra-high': { fgs: 78.3, rate: 49.1 },
      'gpt-6.2-astra':      { fgs: 62.0, rate: 24.5 },
      'gemini-4-neon':      { fgs: 57.7, rate: 26.4 },
      'gpt-6-astra':        { fgs: 47.6, rate: 9.4 },
      'gemini-4-carbon':    { fgs: 43.5, rate: 9.4 },
      'gpt-6.2-sol':        { fgs: 39.9, rate: 7.5 },
      'gemini-4-hydrogen':  { fgs: 35.0, rate: 11.3 },
      'gpt-6.1-sol':        { fgs: 29.8, rate: 1.9 },
      'minimax-m4':         { fgs: 22.5, rate: 3.8 },
      'qwen4-max':          { fgs: 10.9, rate: 0.0 },
      'grok-4.7':           { fgs: 8.7,  rate: 0.0 },
      'kimi-k3.1':          { fgs: 5.1,  rate: 0.0 }
    }
  }
};
