// Settings for the meadow's optional login link. The client id is public by design (no secret).
export const CLIENT_ID = '181624984633-ljorra3q0duqk2j3elm2jnh64ve88ql0.apps.googleusercontent.com';
export const SCOPE = 'https://www.googleapis.com/auth/drive.file';
export const DB = 'kolong-meadow';
export const FOLDER = '코롱이 평원';
// one Drive file "meadow.json": a ledger per device ('dev:<id>') and shared settings ('pref': map, decorations)
export const COLLECTIONS = [{ name: 'meadow', re: /^meadow$/, fileOf: () => 'meadow' }];
