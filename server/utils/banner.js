const env = require('../config/env');

const printBanner = (dbStatus = 'Connecting...') => {
  const cyan = '\x1b[36m';
  const green = '\x1b[32m';
  const yellow = '\x1b[33m';
  const bold = '\x1b[1m';
  const reset = '\x1b[0m';

  console.log(`
${cyan}${bold}====================================================================${reset}
${green}${bold}   _____                 _     ______                               
  / ____|               | |   |  ____|                              
 | (___  _ __ ___   __ _| |__ | |__  |_  ___ __   ___ _ __  ___  ___
  \\___ \\| '_ \` _ \\ / _\` | '_ \\|  __| \\ \\/ / '_ \\ / _ \\ '_ \\/ __|/ _ \\
  ____) | | | | | | (_| | | | | |____ >  <| |_) |  __/ | | \\__ \\  __/
 |______/|_| |_| |_|\\__,_|_| |_|______/_/\\_\\ .__/ \\___|_| |_|___/\\___|
                                          | |                       
                                          |_|                       ${reset}
${cyan}${bold}====================================================================${reset}
 ${bold}🚀 Service:${reset}        Smart Expense Tracker AI REST API v1
 ${bold}🌐 Server URL:${reset}     ${green}http://localhost:${env.PORT}${reset}
 ${bold}📚 Swagger Docs:${reset}   ${yellow}http://localhost:${env.PORT}/api/docs${reset}
 ${bold}⚙️  Environment:${reset}    ${env.NODE_ENV}
 ${bold}🤖 Groq AI Engine:${reset}  ${env.GROQ_API_KEY ? green + 'Active (' + env.GROQ_MODEL + ')' : yellow + 'Heuristic Mock Fallback'}${reset}
 ${bold}🗄️  Database:${reset}       ${dbStatus}
${cyan}${bold}====================================================================${reset}
`);
};

module.exports = printBanner;
