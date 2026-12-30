# GuideKimia

A free Android app that shows the steps of matriculation Chemistry experiments (DK014, DK024, SK015 and SK025) in 3D, with a short note on why.

Created by **Amirul Amrin**.

- Website: https://cubaset04.github.io/guidekimia/
- Download the app: [GuideKimia 0.19](https://cubaset04.github.io/guidekimia/app/GuideKimia-0.19.apk)
- Versions 0.6 and newer are in the [app](app) folder. Versions 0.1 to 0.5 are in the [old-versions](https://github.com/cubaset04/guidekimia/tree/old-versions) branch
- iPhone and iPad: no app yet. Alternatively, use the web version, see [Web AR](https://cubaset04.github.io/guidekimia/web-ar/) (files in the [web](web) folder)
- AR card and pamphlet to print: [print page](https://cubaset04.github.io/guidekimia/print/)

GuideKimia is a student project and a test version. It is not an official Ministry of Education app. Guides marked "Draft" in the app have not been checked by a lecturer yet. In the lab, your lecturer and your lab manual always come first.

This repository holds the website, the web version and the app downloads, not the Android app's source code. The web version finds the AR card with js-aruco2 (MIT licence, see `web/lib/LICENSE.txt`).

## Add a new version
1. Put the app file in the `app` folder, named like `GuideKimia-0.11.apk`.
2. In `index.html`, find `const VERSIONS=[` and add a line for it at the top of the list.
3. Change `latest.txt` to match: `code` is the versionCode of the app, `name` is its version. The app reads this file to tell students about the update.
4. Commit all three. The download buttons then use the new version by themselves.

## File check (SHA-256)
- `GuideKimia-0.6.apk`: `88ae37f6f161a218111101259206cda38722bf6ac192481d3d49e6b8748af33d`
- `GuideKimia-0.7.apk`: `e99dcb6fe7a76e650391e0bb03df2e0f76c1a30cf82d35e7a5d1827d9c1df378`
- `GuideKimia-0.8.apk`: `946e2019b33217d0ca67048b67e73b4997f33dfbbd9a4aebf8c635f6b9d41593`
- `GuideKimia-0.9.apk`: `211ccee6c9450cfad9b36e6d09e7b2ba34c8ccfb203357f9ebc2244651c3682e`
- `GuideKimia-0.11.apk`: `2a08691fd586a23b9f8eb38382b81a73c6f241ee8c2a042e39b79c0330671636`
- `GuideKimia-0.19.apk`: `a0980fa748dde29ea0859b7b39ff409c032e339706ad780bc0bff2d85b60796e`
- `GuideKimia-0.18.apk`: `e2538eeec1fbcb63ed92f8d4e12a1efbb94a872af2ff034ba2057dfa74cbd2bc`
- `GuideKimia-0.17.apk`: `f8de5a5b7e2d434e545658de06e051b145b758fcb0e0eb17943e48636ec049d7`
- `GuideKimia-0.16.apk`: `99f2339688500b830b7629e6e74b01a27ffc0039ede5d0ae36654ac88d412764`
- `GuideKimia-0.15.apk`: `2505e86bb4b5809f7ae98d6f21e4f100aec556c629b0f90577607ccfd15498f7`
- `GuideKimia-0.14.apk`: `b93389cfe31949c28dc91cd9af0f538a26d0ef9836c42f2f39539d46689810b9`
- `GuideKimia-0.13.apk`: `6bc2d5918f960b087fcca80d6dd74e2c54bd828b59dcaa383e4f0e3e72e4abeb`
- `GuideKimia-0.12.apk`: `54030702351d595a7e6e355ae9679407caa33007c4f587b5fb6d782285e550eb`
- `GuideKimia-0.10.apk`: `59f67a892ac71fdd09c77013da4b16bba711b0eba16dec386a1f9ff5d7cfd880`

Fonts: Gabarito and Atkinson Hyperlegible Next (SIL Open Font License).
