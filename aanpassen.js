// Past het door Capacitor gemaakte iPhone-project aan voor Klanqo: muziek op de achtergrond, icoon, opstartscherm.
// Het adres van de server (klanqo.com) zet de server er later zelf in bij het ondertekenen (zie server/ios.py).
const fs = require('fs');
const app = 'ios/App/App';

// 1. Info.plist: blijven spelen met het scherm uit, geen vragen over versleuteling, alleen 64-bit
const plistPad = `${app}/Info.plist`;
let p = fs.readFileSync(plistPad, 'utf8');
const voegToe = (sleutel, xml) => {
  if (p.includes(`<key>${sleutel}</key>`)) return;
  p = p.replace(/<\/dict>\s*<\/plist>\s*$/, `\t<key>${sleutel}</key>\n\t${xml}\n</dict>\n</plist>\n`);
};
voegToe('UIBackgroundModes', '<array>\n\t\t<string>audio</string>\n\t</array>');
voegToe('ITSAppUsesNonExemptEncryption', '<false/>');
voegToe('UIStatusBarStyle', '<string>UIStatusBarStyleLightContent</string>');
p = p.replace('<string>armv7</string>', '<string>arm64</string>');
p = p.replace(/(<key>CFBundleDisplayName<\/key>\s*<string>)[^<]*/, '$1Klanqo');
fs.writeFileSync(plistPad, p);

// 2. icoon en opstartscherm (donker met het logo, zoals de app zelf)
fs.copyFileSync('res/AppIcon-512@2x.png', `${app}/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png`);
for (const n of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']) {
  fs.copyFileSync('res/splash-2732x2732.png', `${app}/Assets.xcassets/Splash.imageset/${n}`);
}
const sb = `${app}/Base.lproj/LaunchScreen.storyboard`;
fs.writeFileSync(sb, fs.readFileSync(sb, 'utf8')
  .replace('<color key="backgroundColor" systemColor="systemBackgroundColor"/>',
    '<color key="backgroundColor" red="0.0549" green="0.0510" blue="0.0784" alpha="1" colorSpace="custom" customColorSpace="sRGB"/>')
  .replace(/<color white="1" alpha="1"[^/]*\/>/, '<color red="0.0549" green="0.0510" blue="0.0784" alpha="1" colorSpace="custom" customColorSpace="sRGB"/>')
  .replace('appearance="light"', 'appearance="dark"'));
// 3. Pushmeldingen: Apple geeft de iPhone een pushnummer; AppDelegate moet dat doorgeven aan Capacitor.
// (De rechten "aps-environment" komen uit het ad-hoc-profiel; de server zet ze bij het ondertekenen in de app.)
const adPad = `${app}/AppDelegate.swift`;
let ad = fs.readFileSync(adPad, 'utf8');
if (!ad.includes('capacitorDidRegisterForRemoteNotifications')) {
  if (!/import Capacitor/.test(ad)) ad = ad.replace('import UIKit', 'import UIKit\nimport Capacitor');
  const methoden = `
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }
}
`;
  const i = ad.lastIndexOf('}');
  if (i < 0) throw new Error('AppDelegate.swift onleesbaar');
  ad = ad.slice(0, i).replace(/\s*$/, '\n') + methoden;
  fs.writeFileSync(adPad, ad);
}
if (!fs.readFileSync(adPad, 'utf8').includes('capacitorDidRegisterForRemoteNotifications')) throw new Error('Pushmeldingen: AppDelegate niet aangepast');
console.log('iPhone-project aangepast');
