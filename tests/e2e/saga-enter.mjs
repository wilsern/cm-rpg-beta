// Press "Enter realm" as a child does. A chapter that has not been started yet first shows its opening story;
// the tests skip it (saga-story.mjs reads it page by page).
export async function enterRealm(page){
 await page.click('[data-act="sagaStart"]');
 const what=await page.waitForSelector('#sagaArena,#sagaStoryPanel');
 if(await what.evaluate(e=>e.id)==='sagaStoryPanel'){await page.click('[data-act="sagaStoryGo"]');await page.waitForSelector('#sagaArena');}
}
