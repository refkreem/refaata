#!/bin/sh
# يجمع ملفات src في index.html واحد
cd "$(dirname "$0")"
{ cat src/head.html; cat src/core.js src/ui.js src/boqimp.js src/forms.js src/xl.js src/costs.js src/expenses.js src/reports.js src/subcert.js src/weekly.js src/wages.js src/mpay.js src/prcenter.js src/costctl.js src/home.js src/ipc.js src/acct.js src/import.js src/settings.js src/access.js src/budget.js src/ai.js src/site.js src/dayexp.js src/custweek.js src/paycenter.js src/quick.js src/mgr.js src/summ.js src/boqquick.js src/alerts.js src/wkhub.js src/attend.js src/projdata.js src/conrec.js src/plan.js src/conflow.js src/drawings.js src/focus.js src/guide.js src/custody.js src/boqview.js src/nag.js src/ipcflow.js src/jexport.js src/pnew.js src/cfprice.js src/advances.js src/ledimp.js src/codes.js src/boqcls.js src/pfull.js src/hubs.js src/stock.js src/boqfree.js src/health.js src/wkproj.js src/custimp.js src/navimpact.js src/printkit.js src/supacct.js src/boqlink.js src/catmgr.js src/expboq.js src/smart.js src/costnorms.js src/expcls.js src/smartsearch.js src/thursday.js src/perf.js src/boot.js; printf '\n</script></body></html>\n'; } > index.html
BID=$(date -u +%Y%m%d-%H%M)
sed -i "s/__BUILD__/$BID/g" index.html
