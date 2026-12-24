from playwright.sync_api import sync_playwright
import base64,sys
with sync_playwright() as p:
  b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);
  for n,w,h,nm in [('a',390,760,'ฟ้าใส'),('b',360,600,'มะลิ'),('c',1366,680,'น้องกัปตันอเมริกาตัวจริง'),('d',780,360,'Bank')]:
    g=b.new_context(viewport={'width':w,'height':h},has_touch=w<800,device_scale_factor=1.5).new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('C',m.text) if m.type=='error' else 0);g.goto('http://localhost:8130/dev.html');g.wait_for_timeout(700);g.screenshot(path=f'/tmp/c_{n}1.png')
    if n=='a':
      print('bars',g.evaluate('__c.bars().join()'));g.click('.go');print(g.inner_text('#em'));print('spread',g.evaluate("(()=>{const c={};for(const n of 'ฟ้า ใบบัว เบล แบงค์ โอ๊ต มิว ปอนด์ เฟิร์น บอส แนน กิ๊ฟ เจมส์ ต้น ฝน พลอย นุ่น ไอซ์ ออม พีท มายด์ แพร ก้อง ตูน จูน บีม มุก วิว เนย โฟม ปลา'.split(' '))c[__c.hash(n)%WISHES.length]=(c[__c.hash(n)%WISHES.length]||0)+1;return JSON.stringify(c)})()"))
    g.fill('#in',nm);g.click('.go');g.wait_for_timeout(1900);g.screenshot(path=f'/tmp/c_{n}2.png');g.wait_for_timeout(7000);g.screenshot(path=f'/tmp/c_{n}3.png')
    print(n,g.evaluate("[__c.s,document.getElementById('msg').scrollHeight-document.getElementById('msg').clientHeight,document.getElementById('hd').textContent]"))
    if n in 'ab':
      g.click('#save');g.wait_for_selector('#sv[open]');d=g.evaluate("document.getElementById('im').src");open(f'/tmp/c_{n}card.jpg','wb').write(base64.b64decode(d.split(',')[1]));g.wait_for_timeout(300);g.screenshot(path=f'/tmp/c_{n}4.png');g.click('#cx');g.click('#again');g.wait_for_timeout(300);print('again',g.evaluate('__c.s'))
