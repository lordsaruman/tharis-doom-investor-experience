const {test,expect}=require('@playwright/test');
test('Finance calculator and controls',async({page})=>{
 await page.goto('http://127.0.0.1:8765/index.html#finanças');
 const root=page.locator('[id="finanças"]');
 await expect(root).toBeVisible();
 await expect(root.locator('#fn-results')).toContainText('19.000');
 await root.locator('#fn-players').fill('20000');
 await expect(root.locator('#fn-results')).toContainText('43.000');
 await root.locator('#fn-reset').click();
 await expect(root.locator('#fn-players')).toHaveValue('10000');
 await root.locator('.fn-basis summary').click();
 await expect(root.locator('.fn-basis > div')).toBeVisible();
});
