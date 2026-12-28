# Changelog

All notable changes to the Karpouzi (KPZI) design system are recorded here. The project uses semantic versioning; before 1.0, a breaking change bumps the minor version. From 0.1.0 on, [release-please](https://github.com/googleapis/release-please) writes each entry from the Conventional Commits merged to `main` (see "Releases" in `AGENTS.md`). Do not edit entries by hand; put migration steps in the commit's `BREAKING CHANGE:` footer. The 0.1.0 entry below was written by hand.

## [0.15.1](https://github.com/maikel-bakker/kpz-design-system/compare/v0.15.0...v0.15.1) (2026-12-28)


### Bug fixes

* **react:** pass the number 0 on to the element ([#301](https://github.com/maikel-bakker/kpz-design-system/issues/301)) ([4d26138](https://github.com/maikel-bakker/kpz-design-system/commit/4d2613803d8e225f50ae1684e57aabb46a219dfe)), refs [#300](https://github.com/maikel-bakker/kpz-design-system/issues/300)

## [0.15.0](https://github.com/maikel-bakker/kpz-design-system/compare/v0.14.1...v0.15.0) (2026-12-27)


### ⚠ BREAKING CHANGES

* **button:** SubmitEvent.submitter is a temporary native button instead of the <kpzi-button> or <kpzi-icon-button>. Give each submit button a value and check event.submitter.value instead of comparing elements or reading the text. The button's name and value are still in new FormData(form).

### Bug fixes

* **button:** submit with a native submitter so React form actions work ([#296](https://github.com/maikel-bakker/kpz-design-system/issues/296)) ([9becbaa](https://github.com/maikel-bakker/kpz-design-system/commit/9becbaa753207cf28bb9dc814b6306a37f1cf39e)), refs [#295](https://github.com/maikel-bakker/kpz-design-system/issues/295)
* **sheet:** ignore the handle while the sheet slides closed ([#299](https://github.com/maikel-bakker/kpz-design-system/issues/299)) ([203b42f](https://github.com/maikel-bakker/kpz-design-system/commit/203b42f05524f09f1850e9f18da1e191074d1ff4)), refs [#298](https://github.com/maikel-bakker/kpz-design-system/issues/298)

## [0.14.1](https://github.com/maikel-bakker/kpz-design-system/compare/v0.14.0...v0.14.1) (2026-12-26)


### Bug fixes

* **list-item:** show the headline on static rows ([#292](https://github.com/maikel-bakker/kpz-design-system/issues/292)) ([69d29ac](https://github.com/maikel-bakker/kpz-design-system/commit/69d29ac8a6ad88e3796aeef0ea776080e46a9076)), refs [#288](https://github.com/maikel-bakker/kpz-design-system/issues/288)
* **progress:** warn about a missing label only when there is none ([#294](https://github.com/maikel-bakker/kpz-design-system/issues/294)) ([308b183](https://github.com/maikel-bakker/kpz-design-system/commit/308b18341b4b9c64c3c17fa993bb1ffbd577373d)), refs [#290](https://github.com/maikel-bakker/kpz-design-system/issues/290)
* **snackbar:** hide the closed snackbar and buttons it was not given ([#289](https://github.com/maikel-bakker/kpz-design-system/issues/289)) ([37ff340](https://github.com/maikel-bakker/kpz-design-system/commit/37ff34082cf38dbeaea016dec83a57616289e3c1))
* stop npm install from failing in apps ([#286](https://github.com/maikel-bakker/kpz-design-system/issues/286)) ([96f3a25](https://github.com/maikel-bakker/kpz-design-system/commit/96f3a25386340496af0ba72a8a86ae63f1c3f21c))

## [0.14.0](https://github.com/maikel-bakker/kpz-design-system/compare/v0.13.0...v0.14.0) (2026-12-25)


### Features

* **button:** support native navigation and decorative icons ([#279](https://github.com/maikel-bakker/kpz-design-system/issues/279)) ([982f474](https://github.com/maikel-bakker/kpz-design-system/commit/982f4746382591eaef441a6e17e9e1333b394cd3))
* **forms:** support external labels and submit on Enter ([#278](https://github.com/maikel-bakker/kpz-design-system/issues/278)) ([e85f51e](https://github.com/maikel-bakker/kpz-design-system/commit/e85f51e3e7bfafa56e3b380ee071cb7de371e9bf))
* **sheet:** drag to dismiss, and half and full height ([#284](https://github.com/maikel-bakker/kpz-design-system/issues/284)) ([650d883](https://github.com/maikel-bakker/kpz-design-system/commit/650d883bf8f455821be936fd31943dbeca4ce7fb))


### Bug fixes

* **autocomplete:** preserve forced-colour labels and finish iteration 9 review ([#271](https://github.com/maikel-bakker/kpz-design-system/issues/271)) ([472e7dc](https://github.com/maikel-bakker/kpz-design-system/commit/472e7dcf83bb63ad220eab9c2481cb44f6014627))
* **core:** centre overlays in Firefox when their direction differs ([#282](https://github.com/maikel-bakker/kpz-design-system/issues/282)) ([1581be0](https://github.com/maikel-bakker/kpz-design-system/commit/1581be07ab36802f5ed925891f2fd5547e034573))
* **core:** follow the latest scroll position on a busy page ([#285](https://github.com/maikel-bakker/kpz-design-system/issues/285)) ([062af3d](https://github.com/maikel-bakker/kpz-design-system/commit/062af3df35fec481ee3acbc5e26270aac9245815))
* **core:** support server imports and React host markup ([#276](https://github.com/maikel-bakker/kpz-design-system/issues/276)) ([31dcc2b](https://github.com/maikel-bakker/kpz-design-system/commit/31dcc2b50573d70c7c9f86f5f2edaf1ad553bd6f))
* **forms:** support external form association in React ([#273](https://github.com/maikel-bakker/kpz-design-system/issues/273)) ([1f107d7](https://github.com/maikel-bakker/kpz-design-system/commit/1f107d7da5c1694a93e5449b3089f88ff278fa21))


### Documentation

* **app-layout:** define shell and navigation ownership ([#277](https://github.com/maikel-bakker/kpz-design-system/issues/277)) ([1eedcdf](https://github.com/maikel-bakker/kpz-design-system/commit/1eedcdf937351f664557ad5b944679105a227025))
* **data-table:** define semantics and interaction scope ([#275](https://github.com/maikel-bakker/kpz-design-system/issues/275)) ([7573dd9](https://github.com/maikel-bakker/kpz-design-system/commit/7573dd9db77c170361bc280c0b869f213065ce93))
* **docs:** record reflow, zoom and text-spacing checks ([#283](https://github.com/maikel-bakker/kpz-design-system/issues/283)) ([aea81be](https://github.com/maikel-bakker/kpz-design-system/commit/aea81bee126d317bc21a4300824894d0aa13c3c0))
* **slider:** add a plain HTML range with its script ([#280](https://github.com/maikel-bakker/kpz-design-system/issues/280)) ([3636743](https://github.com/maikel-bakker/kpz-design-system/commit/36367438fbe8768f04f804632f5b83698a4a68e5))

## [0.13.0](https://github.com/maikel-bakker/kpz-design-system/compare/v0.12.0...v0.13.0) (2026-12-23)


### Features

* **autocomplete:** add single-value autocomplete ([#225](https://github.com/maikel-bakker/kpz-design-system/issues/225)) ([#263](https://github.com/maikel-bakker/kpz-design-system/issues/263)) ([9bf7f6b](https://github.com/maikel-bakker/kpz-design-system/commit/9bf7f6bd18fec5d209d86a59a1e8b1ce7500d442))
* **button-group:** add grouped actions and toggles ([#264](https://github.com/maikel-bakker/kpz-design-system/issues/264)) ([0171a32](https://github.com/maikel-bakker/kpz-design-system/commit/0171a32509b19d04d64db08e45b65728a4f33004))
* **carousel:** add native scroll-snapped carousel ([#259](https://github.com/maikel-bakker/kpz-design-system/issues/259)) ([82fa923](https://github.com/maikel-bakker/kpz-design-system/commit/82fa923b86d6b9715c357b3c755645753b845f35))
* **checkbox-group:** add grouped selection and validation ([#261](https://github.com/maikel-bakker/kpz-design-system/issues/261)) ([d9ef31a](https://github.com/maikel-bakker/kpz-design-system/commit/d9ef31a9eb32562bca349c90d4cd1aa58badd0b8))
* **core:** expose overlay trigger state on KPZI buttons ([#258](https://github.com/maikel-bakker/kpz-design-system/issues/258)) ([ee7a236](https://github.com/maikel-bakker/kpz-design-system/commit/ee7a2365c509cd2a5985d6edb26a76a11371b791))
* **core:** share composite roving focus ([#257](https://github.com/maikel-bakker/kpz-design-system/issues/257)) ([9cfea98](https://github.com/maikel-bakker/kpz-design-system/commit/9cfea98f5ef7250e16636acd2b37b335d6f6a0e7))
* **fab-menu:** add accessible floating action menu ([#267](https://github.com/maikel-bakker/kpz-design-system/issues/267)) ([2ea7e85](https://github.com/maikel-bakker/kpz-design-system/commit/2ea7e85e5b4ed4fa5e7e3a0d65cafe9cc63776bc))
* **split-button:** add accessible split button component ([#266](https://github.com/maikel-bakker/kpz-design-system/issues/266)) ([ac3ac08](https://github.com/maikel-bakker/kpz-design-system/commit/ac3ac088abc58999a3db0b6458288f9a855e538e))
* **toolbar:** add accessible action toolbar ([#265](https://github.com/maikel-bakker/kpz-design-system/issues/265)) ([f786d3b](https://github.com/maikel-bakker/kpz-design-system/commit/f786d3b64d9365dcd80c13ebda3f64c9215e09e2))


### Bug fixes

* **time-picker:** synchronize dialog close state ([#269](https://github.com/maikel-bakker/kpz-design-system/issues/269)) ([4c1fe29](https://github.com/maikel-bakker/kpz-design-system/commit/4c1fe29457f9b58051eacdab835386f3d5860685))


### Documentation

* **governance:** record iteration 9 autocomplete decision ([#220](https://github.com/maikel-bakker/kpz-design-system/issues/220)) ([#262](https://github.com/maikel-bakker/kpz-design-system/issues/262)) ([9d75283](https://github.com/maikel-bakker/kpz-design-system/commit/9d7528314a900d14b31a262608ee22fcd8023b0d))

## [0.12.0](https://github.com/maikel-bakker/kpz-design-system/compare/v0.11.0...v0.12.0) (2026-12-22)


### Features

* **core:** add shared scroll-state helper ([#242](https://github.com/maikel-bakker/kpz-design-system/issues/242)) ([e7b0999](https://github.com/maikel-bakker/kpz-design-system/commit/e7b09993250ea1444116227fd5445ead50a51fe7))
* **date-range-picker:** add docked and modal range picker ([c255ebb](https://github.com/maikel-bakker/kpz-design-system/commit/c255ebb6a81c336bb1a9dd7e6b334ec9d8b177d1)), refs [#216](https://github.com/maikel-bakker/kpz-design-system/issues/216)
* **fab:** add floating action button ([be42147](https://github.com/maikel-bakker/kpz-design-system/commit/be42147e6750aeddc641e039b5cec4c90c14a198))
* **search:** add compact full-screen view ([23f53bc](https://github.com/maikel-bakker/kpz-design-system/commit/23f53bcaa137ed7bc368d883b6fa052ff38cce23))
* **time-picker:** add typed and dial time picker ([699f92a](https://github.com/maikel-bakker/kpz-design-system/commit/699f92a8ddcbc93c9c1bde4e164741034cd857c4)), refs [#215](https://github.com/maikel-bakker/kpz-design-system/issues/215)
* **top-app-bar:** add medium and large collapsing variants ([9986811](https://github.com/maikel-bakker/kpz-design-system/commit/99868119a12ec9c757cba6c8bc4f71c403d66a10))


### Bug fixes

* **slider:** submit range values under explicit names ([#256](https://github.com/maikel-bakker/kpz-design-system/issues/256)) ([dcf9e75](https://github.com/maikel-bakker/kpz-design-system/commit/dcf9e75b08414034db7b0b7cd8994f07bb13fb31))


### Documentation

* resolve iteration 8 decisions ([#255](https://github.com/maikel-bakker/kpz-design-system/issues/255)) ([b8a3d95](https://github.com/maikel-bakker/kpz-design-system/commit/b8a3d95476230614374cb5a0a07bf17042d7e13a))

## [0.11.0](https://github.com/maikel-bakker/kpz-design-system/compare/v0.10.0...v0.11.0) (2026-12-21)


### Features

* **date-picker:** settle date values and add isDateDisabled and first-day-of-week ([#241](https://github.com/maikel-bakker/kpz-design-system/issues/241)) ([e39a367](https://github.com/maikel-bakker/kpz-design-system/commit/e39a367fa04c192a9c7b63280861f904ce04c078))
* **navigation-drawer:** add modal and auto modes ([#239](https://github.com/maikel-bakker/kpz-design-system/issues/239)) ([c71966c](https://github.com/maikel-bakker/kpz-design-system/commit/c71966c9c99dbb63da8804f7bc6721ce801dd645))
* **sheet:** settle the shared modal surface and slide sheets in from their edge ([#238](https://github.com/maikel-bakker/kpz-design-system/issues/238)) ([d45e477](https://github.com/maikel-bakker/kpz-design-system/commit/d45e47798aec7ed9059a545ae28097888b485929)), refs [#189](https://github.com/maikel-bakker/kpz-design-system/issues/189) [#106](https://github.com/maikel-bakker/kpz-design-system/issues/106)

## [0.10.0](https://github.com/maikel-bakker/kpz-design-system/compare/v0.9.0...v0.10.0) (2026-12-21)


### Features

* **date-picker:** add docked and modal date picker ([#235](https://github.com/maikel-bakker/kpz-design-system/issues/235)) ([5b9f3d6](https://github.com/maikel-bakker/kpz-design-system/commit/5b9f3d66dbf2c90409e50d6b15708256898ee2a1))
* **navigation-drawer:** add standard navigation drawer ([#234](https://github.com/maikel-bakker/kpz-design-system/issues/234)) ([bf23c80](https://github.com/maikel-bakker/kpz-design-system/commit/bf23c808c5371b16659d297300c20737df4ddac2))
* **sheet:** add modal and standard sheets ([#233](https://github.com/maikel-bakker/kpz-design-system/issues/233)) ([8118404](https://github.com/maikel-bakker/kpz-design-system/commit/8118404e9666d9f3eeaa5957772a33e74e91ae43))
* **top-app-bar:** add small and centered app bars ([#232](https://github.com/maikel-bakker/kpz-design-system/issues/232)) ([4655abf](https://github.com/maikel-bakker/kpz-design-system/commit/4655abf97c987cd002bb2d47c9971d6af907b0a4))

## [0.9.0](https://github.com/maikel-bakker/kpz-design-system/compare/v0.8.0...v0.9.0) (2026-12-21)


### Features

* **search:** add accessible search bar ([#206](https://github.com/maikel-bakker/kpz-design-system/issues/206)) ([eea4190](https://github.com/maikel-bakker/kpz-design-system/commit/eea41909ebbe366fcc66f835ec6e8cc43217ba5d))
* **segmented-button:** add native single and multi selection ([#207](https://github.com/maikel-bakker/kpz-design-system/issues/207)) ([ca41487](https://github.com/maikel-bakker/kpz-design-system/commit/ca414870653b35e54abadf8651e5fd12ff3a650c))
* **slider:** add continuous and range slider ([#204](https://github.com/maikel-bakker/kpz-design-system/issues/204)) ([bcf8106](https://github.com/maikel-bakker/kpz-design-system/commit/bcf81063cea1ec7348fb4f36f723e5006ae23168))


### Documentation

* **governance:** list the iteration 8 open decisions ([#218](https://github.com/maikel-bakker/kpz-design-system/issues/218)) ([b7c0597](https://github.com/maikel-bakker/kpz-design-system/commit/b7c05972baf9a29766473a283cf8a765ff5c6019))
* **governance:** settle Iteration 6 accessibility contracts ([#200](https://github.com/maikel-bakker/kpz-design-system/issues/200)) ([a19e65f](https://github.com/maikel-bakker/kpz-design-system/commit/a19e65fc2ead7b5220a6c64f03b328ab933a1366))

## [0.8.0](https://github.com/maikel-bakker/kpz-design-system/compare/v0.7.0...v0.8.0) (2026-12-21)


### Features

* **badge:** add badge component ([#185](https://github.com/maikel-bakker/kpz-design-system/issues/185)) ([ab19341](https://github.com/maikel-bakker/kpz-design-system/commit/ab193413a15eaba1dc9b775e607a79280dd1098c))
* **card:** add card component ([#188](https://github.com/maikel-bakker/kpz-design-system/issues/188)) ([209acab](https://github.com/maikel-bakker/kpz-design-system/commit/209acab4c5a7ea5efb314cb2a9a2408c4d5a2047))
* **list:** add list and list item components ([#187](https://github.com/maikel-bakker/kpz-design-system/issues/187)) ([1a4e8ac](https://github.com/maikel-bakker/kpz-design-system/commit/1a4e8acb4ea8940770f08fe02eb0e74dd706649b))
* **navigation:** add adaptive navigation bar and rail ([#186](https://github.com/maikel-bakker/kpz-design-system/issues/186)) ([e834a48](https://github.com/maikel-bakker/kpz-design-system/commit/e834a482e399a4290f62497455a4926bca475cd0))

## [0.7.0](https://github.com/maikel-bakker/kpz-design-system/compare/v0.6.0...v0.7.0) (2026-12-20)


### Features

* **button:** match the loading spinner to the circular progress indicator ([#169](https://github.com/maikel-bakker/kpz-design-system/issues/169)) ([98bfafe](https://github.com/maikel-bakker/kpz-design-system/commit/98bfafe31f1b4a10e49fcaa5aab936bcde6da6b6))
* **core:** add a positioning fallback and keep overlays in the viewport ([#183](https://github.com/maikel-bakker/kpz-design-system/issues/183)) ([2ca43c0](https://github.com/maikel-bakker/kpz-design-system/commit/2ca43c085805193db1d995d69e7473adc6a4384b)), refs [#118](https://github.com/maikel-bakker/kpz-design-system/issues/118) [#172](https://github.com/maikel-bakker/kpz-design-system/issues/172)
* **menu:** add accessible anchored menu ([#174](https://github.com/maikel-bakker/kpz-design-system/issues/174)) ([e71338d](https://github.com/maikel-bakker/kpz-design-system/commit/e71338d54ea5e615fe0409dfdb3eba7cecf20bb5))
* **popover:** add anchored rich popover ([#175](https://github.com/maikel-bakker/kpz-design-system/issues/175)) ([8872150](https://github.com/maikel-bakker/kpz-design-system/commit/88721501fc30191c342ef7b5f5e538237be3d568))
* **tokens:** add a 320px overlay width for popovers ([#181](https://github.com/maikel-bakker/kpz-design-system/issues/181)) ([1f7952f](https://github.com/maikel-bakker/kpz-design-system/commit/1f7952fda6585d80bf423488db34f8a9e872086c)), refs [#180](https://github.com/maikel-bakker/kpz-design-system/issues/180)
* **tokens:** add thick border, xs and xl radius, focus layer, overlay widths and placeholder colour ([#178](https://github.com/maikel-bakker/kpz-design-system/issues/178)) ([822106b](https://github.com/maikel-bakker/kpz-design-system/commit/822106b358fb1ebee265f92f1dab6d45e6eba5a9))


### Bug fixes

* **menu:** keep disabled items focusable ([#182](https://github.com/maikel-bakker/kpz-design-system/issues/182)) ([2b537e3](https://github.com/maikel-bakker/kpz-design-system/commit/2b537e3f56598a9141bf2a977294a6e228b72bba)), refs [#150](https://github.com/maikel-bakker/kpz-design-system/issues/150)


### Documentation

* **foundations:** settle disabled menu items and submenus ([#164](https://github.com/maikel-bakker/kpz-design-system/issues/164)) ([289eb0d](https://github.com/maikel-bakker/kpz-design-system/commit/289eb0d75c99b8665ae6044339108ef36b713843))
* **foundations:** settle overlay trigger association and menu rules ([289eb0d](https://github.com/maikel-bakker/kpz-design-system/commit/289eb0d75c99b8665ae6044339108ef36b713843)), refs [#142](https://github.com/maikel-bakker/kpz-design-system/issues/142) [#149](https://github.com/maikel-bakker/kpz-design-system/issues/149) [#150](https://github.com/maikel-bakker/kpz-design-system/issues/150) [#151](https://github.com/maikel-bakker/kpz-design-system/issues/151)

## [0.6.0](https://github.com/maikel-bakker/kpz-design-system/compare/v0.5.0...v0.6.0) (2026-12-20)


### Features

* **button:** add danger variant ([#125](https://github.com/maikel-bakker/kpz-design-system/issues/125)) ([70f3f01](https://github.com/maikel-bakker/kpz-design-system/commit/70f3f013cd23c8e8c2b02eea633fbe5a0cc79661))
* **core:** add shared anchor positioning helper ([#154](https://github.com/maikel-bakker/kpz-design-system/issues/154)) ([213ffb6](https://github.com/maikel-bakker/kpz-design-system/commit/213ffb6a5875238bdfd9f30f45f78facefaa8d17))
* **core:** resolve overlay triggers by wrapping or for ([#165](https://github.com/maikel-bakker/kpz-design-system/issues/165)) ([08171d7](https://github.com/maikel-bakker/kpz-design-system/commit/08171d72a96904ed400d289678368a0544b532b6))
* **icons:** add filled icon variants for selected states ([#122](https://github.com/maikel-bakker/kpz-design-system/issues/122)) ([ad1905b](https://github.com/maikel-bakker/kpz-design-system/commit/ad1905b595dd5a6a0ca4a1e4517bce60f34e991d))
* **progress:** add linear and circular progress indicators ([#130](https://github.com/maikel-bakker/kpz-design-system/issues/130)) ([9fc5a90](https://github.com/maikel-bakker/kpz-design-system/commit/9fc5a90c0ab0929f831ce69d8d54d2c2a790fab6))
* **snackbar:** add non-modal feedback component ([#134](https://github.com/maikel-bakker/kpz-design-system/issues/134)) ([8d03dce](https://github.com/maikel-bakker/kpz-design-system/commit/8d03dce6fed0a61f8956ad3f5f27927a8438dbd0))
* **tabs-chip:** add tabs and chips components ([#131](https://github.com/maikel-bakker/kpz-design-system/issues/131)) ([9b92124](https://github.com/maikel-bakker/kpz-design-system/commit/9b921242f79334fc1c0b17ee28f24844cc8a345b))
* **tokens:** add danger hover and pressed colours ([#127](https://github.com/maikel-bakker/kpz-design-system/issues/127)) ([1a43b58](https://github.com/maikel-bakker/kpz-design-system/commit/1a43b584ba398d258cfd7ae702c1345995789119)), refs [#124](https://github.com/maikel-bakker/kpz-design-system/issues/124)
* **tokens:** add inverse and subtle action colours ([#123](https://github.com/maikel-bakker/kpz-design-system/issues/123)) ([3f18632](https://github.com/maikel-bakker/kpz-design-system/commit/3f1863259892cfff720ab23f0cd15b8c3230bb62))
* **tooltip:** add plain text tooltip ([#155](https://github.com/maikel-bakker/kpz-design-system/issues/155)) ([9ce8387](https://github.com/maikel-bakker/kpz-design-system/commit/9ce8387a8c83ea7a944b3bef054b39fe07f65342))


### Documentation

* **contributing:** require visual PR evidence ([#132](https://github.com/maikel-bakker/kpz-design-system/issues/132)) ([7787fc2](https://github.com/maikel-bakker/kpz-design-system/commit/7787fc2491fc46b87694586b7084033e4e86715e))
* reduce agent token usage ([#128](https://github.com/maikel-bakker/kpz-design-system/issues/128)) ([dfd18d8](https://github.com/maikel-bakker/kpz-design-system/commit/dfd18d8ee5b50562bd1b7b98ff174185a6d3f4a3))
* settle validation timing and overlay positioning ([#119](https://github.com/maikel-bakker/kpz-design-system/issues/119)) ([d479012](https://github.com/maikel-bakker/kpz-design-system/commit/d47901215948cc67dc6379b73b376d0b389790fe))

## [0.5.0](https://github.com/maikel-bakker/kpz-design-system/compare/v0.4.0...v0.5.0) (2026-12-19)


### Features

* **dialog:** add kpzi-dialog ([#111](https://github.com/maikel-bakker/kpz-design-system/issues/111)) ([1507c5c](https://github.com/maikel-bakker/kpz-design-system/commit/1507c5c1b31d6269ac1a74ce522f89b45ee63d3a))
* **icon-button:** add kpzi-icon-button ([#110](https://github.com/maikel-bakker/kpz-design-system/issues/110)) ([6ddb265](https://github.com/maikel-bakker/kpz-design-system/commit/6ddb26588d9e0a29f6b11328f563f6ba751f272e))
* **select:** add kpzi-select ([#109](https://github.com/maikel-bakker/kpz-design-system/issues/109)) ([06fdaa9](https://github.com/maikel-bakker/kpz-design-system/commit/06fdaa9c26bc82fe41b800c573fb478a27051d46))
* **textarea:** add kpzi-textarea ([#104](https://github.com/maikel-bakker/kpz-design-system/issues/104)) ([41a1632](https://github.com/maikel-bakker/kpz-design-system/commit/41a163257db8cc647093e5ccf9a5100a18922f84))


### Documentation

* **button:** add an accessibility page with a WCAG 2.2 mapping ([#78](https://github.com/maikel-bakker/kpz-design-system/issues/78)) ([3ecec31](https://github.com/maikel-bakker/kpz-design-system/commit/3ecec3183616f7c6bcf6f8ea8510913092b6ece5))
* fix links to component docs pages and check every Storybook link ([#102](https://github.com/maikel-bakker/kpz-design-system/issues/102)) ([850a2f6](https://github.com/maikel-bakker/kpz-design-system/commit/850a2f60416662996c74ae44ca7e77c2cd0caf51))

## [0.4.0](https://github.com/maikel-bakker/kpz-design-system/compare/v0.3.0...v0.4.0) (2026-12-19)


### Features

* **checkbox:** add kpzi-checkbox and the shared form-control helper ([#88](https://github.com/maikel-bakker/kpz-design-system/issues/88)) ([d1e77bb](https://github.com/maikel-bakker/kpz-design-system/commit/d1e77bbda21110c1daee0548cfcc1426e59bdea0))
* **radio:** add kpzi-radio-group and kpzi-radio ([#93](https://github.com/maikel-bakker/kpz-design-system/issues/93)) ([8b89884](https://github.com/maikel-bakker/kpz-design-system/commit/8b898843c549de7dd1b6c98fc21b61cc4df9259e))
* **switch:** add kpzi-switch ([#92](https://github.com/maikel-bakker/kpz-design-system/issues/92)) ([3420c77](https://github.com/maikel-bakker/kpz-design-system/commit/3420c773343aa3481e66ed0cd0877a005c3e795a))
* **text-field:** add kpzi-text-field ([#97](https://github.com/maikel-bakker/kpz-design-system/issues/97)) ([95af52e](https://github.com/maikel-bakker/kpz-design-system/commit/95af52eed5158dc0b2f57b890b9e4b2b04101328))
* **tokens:** add the motion scale for enter and exit transitions ([#79](https://github.com/maikel-bakker/kpz-design-system/issues/79)) ([7903706](https://github.com/maikel-bakker/kpz-design-system/commit/7903706b3edf36781a9d84422fd500fdd586fbb8)), refs [#32](https://github.com/maikel-bakker/kpz-design-system/issues/32)


### Documentation

* **storybook:** render Markdown tables and add a React usage snippet ([#76](https://github.com/maikel-bakker/kpz-design-system/issues/76)) ([072e19a](https://github.com/maikel-bakker/kpz-design-system/commit/072e19a4f49be61d96de41ce18f85b7c196ff576))

## [0.3.0](https://github.com/maikel-bakker/kpz-design-system/compare/v0.2.0...v0.3.0) (2026-12-18)


### ⚠ BREAKING CHANGES

* **button:** --kpzi-color-action-subtle, -action-subtle-hover and -action-subtle-active are removed, as are --kpzi-button-{secondary,tertiary}-background-hover and -background-active. Override --kpzi-button-{secondary,tertiary}-state-layer (the layer colour) or --kpzi-state-layer-hover / -pressed (the opacity) instead.
* **styles:** `@kpzi/design-system/global.css` is removed. Import `@kpzi/design-system/tokens.css` and `@kpzi/design-system/fonts.css` instead, and set the page styles you want yourself, for example `:root { font: var(--kpzi-type-body); color: var(--kpzi-color-text); background: var(--kpzi-color-canvas); }`. If your app has an unlayered reset that targets elements (such as `button { font: inherit }`), it now overrides the plain-HTML classes from components.css: put it in a layer declared before KPZI's, `@layer reset, kpzi;`. The Web Components are not affected.

### Features

* **button:** use M3 state layers for secondary and tertiary hover and pressed ([#68](https://github.com/maikel-bakker/kpz-design-system/issues/68)) ([9b9ef3c](https://github.com/maikel-bakker/kpz-design-system/commit/9b9ef3c85b6330dc106258d376f59dbfdba0b547))
* **icon:** add the icon system and &lt;kpzi-icon&gt; ([#70](https://github.com/maikel-bakker/kpz-design-system/issues/70)) ([dea73de](https://github.com/maikel-bakker/kpz-design-system/commit/dea73de993315c35bcabe87409cef131eea39943)), refs [#3](https://github.com/maikel-bakker/kpz-design-system/issues/3)
* **tokens:** add breakpoints, the page grid and container widths ([#71](https://github.com/maikel-bakker/kpz-design-system/issues/71)) ([a61449f](https://github.com/maikel-bakker/kpz-design-system/commit/a61449f8f7f4236c75eb729428dd50c9bd1dcaab)), refs [#31](https://github.com/maikel-bakker/kpz-design-system/issues/31)


### Bug fixes

* **storybook:** register components in the production Storybook build ([#67](https://github.com/maikel-bakker/kpz-design-system/issues/67)) ([fe803cf](https://github.com/maikel-bakker/kpz-design-system/commit/fe803cf62f8c9a0b126a5a977fa6344356ae253a))


### Refactoring

* **styles:** remove global.css and layer the stylesheets ([#65](https://github.com/maikel-bakker/kpz-design-system/issues/65)) ([bd35728](https://github.com/maikel-bakker/kpz-design-system/commit/bd35728b2691a0752b2c3d68499ee56302250668))

## [0.2.0](https://github.com/maikel-bakker/kpz-design-system/compare/v0.1.1...v0.2.0) (2026-12-18)


### ⚠ BREAKING CHANGES

* **tokens:** the --kpzi-palette-green-600, -amber-600, -red-600, -green-400, -amber-400 and -red-400 primitives are removed, and the values of --kpzi-color-success, -warning and -danger change. Use the semantic status tokens; the new primitives are tonal (red-, green-, orange- and blue- 10 to 90).
* **tokens:** --kpzi-font-line-height-label is removed. Use --kpzi-font-line-height-sm (same value, 1.25rem), or better the role token --kpzi-type-label-line-height.

### Features

* **tokens:** add elevation, scrim and layering tokens ([#69](https://github.com/maikel-bakker/kpz-design-system/issues/69)) ([6d003d7](https://github.com/maikel-bakker/kpz-design-system/commit/6d003d7e9782065b9dd3c05145339a00c2501e88)), refs [#30](https://github.com/maikel-bakker/kpz-design-system/issues/30)
* **tokens:** add the status colour roles ([#66](https://github.com/maikel-bakker/kpz-design-system/issues/66)) ([2c23e86](https://github.com/maikel-bakker/kpz-design-system/commit/2c23e86230547cf7d3dd7a9736a917f9ed2ecfd2))
* **tokens:** add the typography scale and Noto Sans Mono ([#64](https://github.com/maikel-bakker/kpz-design-system/issues/64)) ([2a9e295](https://github.com/maikel-bakker/kpz-design-system/commit/2a9e2950cf2d91e60aa71459fe1f07a98486b283))
* **tokens:** publish tokens.json in DTCG format and generate tokens.css from it ([#56](https://github.com/maikel-bakker/kpz-design-system/issues/56)) ([e5dabc8](https://github.com/maikel-bakker/kpz-design-system/commit/e5dabc8167921e95fac6cbf024b52017600b2597)), refs [#15](https://github.com/maikel-bakker/kpz-design-system/issues/15)
* **tokens:** self-host Noto Sans as the KPZI typeface ([#62](https://github.com/maikel-bakker/kpz-design-system/issues/62)) ([460595a](https://github.com/maikel-bakker/kpz-design-system/commit/460595a604e3ff1fdb67e45ebb718a4630cd8d3c)), refs [#13](https://github.com/maikel-bakker/kpz-design-system/issues/13)


### Bug fixes

* **storybook:** keep light-dark() in the Storybook build ([#72](https://github.com/maikel-bakker/kpz-design-system/issues/72)) ([469ef9d](https://github.com/maikel-bakker/kpz-design-system/commit/469ef9dfbc49a541faeca17a020fc0fcbcd0c8d0))


### Reverts

* review pull requests with Claude Code ([#57](https://github.com/maikel-bakker/kpz-design-system/issues/57)) ([3493ca6](https://github.com/maikel-bakker/kpz-design-system/commit/3493ca617cf71e05694ed7fe10f89d36a5287b96))


### Documentation

* add a screenshots and video section to the PR template ([#55](https://github.com/maikel-bakker/kpz-design-system/issues/55)) ([5c726fe](https://github.com/maikel-bakker/kpz-design-system/commit/5c726fef4d1492004e7257775eae5a0040c65744))
* **tokens:** keep the M3 baseline palette as the KPZI brand palette ([#60](https://github.com/maikel-bakker/kpz-design-system/issues/60)) ([644b419](https://github.com/maikel-bakker/kpz-design-system/commit/644b419f770b595683cc1576ad813e3e8c02a5ad)), refs [#12](https://github.com/maikel-bakker/kpz-design-system/issues/12)

## [0.1.1](https://github.com/maikel-bakker/kpz-design-system/compare/v0.1.0...v0.1.1) (2026-12-18)


### Bug fixes

* keep Storybook specimen helpers out of the published global.css ([#45](https://github.com/maikel-bakker/kpz-design-system/issues/45)) ([0dd3dcf](https://github.com/maikel-bakker/kpz-design-system/commit/0dd3dcfbd1bca720d6d973b560213dc15613beeb)), refs [#38](https://github.com/maikel-bakker/kpz-design-system/issues/38)


### Documentation

* add contributing guide, issue templates, foundations pages and component scaffold ([#23](https://github.com/maikel-bakker/kpz-design-system/issues/23)) ([e176d45](https://github.com/maikel-bakker/kpz-design-system/commit/e176d453ae799789c11faf73dd7d1a269da1f9d3))
* list the new foundations and tooling decisions ([#44](https://github.com/maikel-bakker/kpz-design-system/issues/44)) ([d024f8e](https://github.com/maikel-bakker/kpz-design-system/commit/d024f8e4482f09c3fb01b7adbb8df3d845a765c1)), refs [#43](https://github.com/maikel-bakker/kpz-design-system/issues/43)

## 0.1.0 (2026-12-17)

First release, published as `@kpzi/design-system`.

Status: Draft. Button is "Draft, in review" until the remaining open decisions listed below are resolved.

### Changed

- **BREAKING (pre-1.0): the `kpz` prefix is now `kpzi`.** The package is `@kpzi/design-system`, and every public name moves to the new prefix. Nothing was published under the old names.

| Before | After |
| --- | --- |
| `<kpz-button>` | `<kpzi-button>` |
| `.kpz-button`, `.kpz-button--primary`, `.kpz-button__label` | `.kpzi-button`, `.kpzi-button--primary`, `.kpzi-button__label` |
| `--kpz-*` tokens (for example `--kpz-color-action`) | `--kpzi-*` (`--kpzi-color-action`) |
| `data-kpz-theme` | `data-kpzi-theme` |
| `KpzElement`, `KpzButton`, `KPZ_BUTTON_*` and other exports | `KpziElement`, `KpziButton`, `KPZI_BUTTON_*` |
| `kpz-*` agent roles (`kpz-component`, …) | `kpzi-*` (`kpzi-component`, …) |

The GitHub repository keeps its `kpz-design-system` name for now.

### Added

- **npm package and automated releases.** `npm run build` produces the package in `dist/`: ES modules per entry (`@kpzi/design-system`, `/button`, `/button/react`), type declarations including the `<kpzi-button>` JSX typings, and bundled `tokens.css`, `global.css` and `components.css`. React is an optional peer dependency (18 or later); the Storybook packages moved to dev dependencies. CI builds the package and lints it with publint. release-please opens release PRs from Conventional Commits, and merging one publishes to npm through trusted publishing with provenance. Adds an MIT `LICENSE` and a `README`.
- **Pull-request flow.** `main` is protected: changes land through squash-merged pull requests once CI passes. CI also lints the PR title, which becomes the commit on `main`, and a PR template carries the completion checklist (both themes, interaction and unit tests, docs, accessibility, decisions, changelog). The rules are in "Branches and pull requests" in `AGENTS.md`.
- **Decisions tracked as GitHub issues.** Every open design-system decision is now a GitHub issue labelled `decision` ([#1](https://github.com/maikel-bakker/kpz-design-system/issues/1) to [#16](https://github.com/maikel-bakker/kpz-design-system/issues/16)). Button's "Open decisions" and the "Unresolved decisions" in `foundations.md` keep one linked line per issue, and topics both files listed now share one issue. Resolved decisions stay as a dated log in the docs. The process is in "Decisions" in `AGENTS.md`, and the coordinator role owns the issues. The Button resolved-decision dates were corrected from 2026-12-18 to 2026-12-17.
- **Conventional commits, CI and GitHub Pages.** commitlint (`@commitlint/config-conventional`) checks every commit message through a husky `commit-msg` hook, and the `pre-commit` hook runs `npm run typecheck`. `.github/workflows/ci.yml` runs commitlint, type checking, unit tests, interaction tests and the Storybook build on pull requests and pushes to `main`, then deploys Storybook to GitHub Pages from `main`. CI uses Node 24 (`.nvmrc`). The Storybook logo link (`brandUrl`) is now relative so it works under the Pages sub-path. The rules are in "Commits" and "CI and hosting" in `AGENTS.md`.
- **Vitest unit tests for core.** A second Vitest project, `unit`, runs `src/**/*.test.{ts,tsx}` in the same headless Chromium as the Storybook tests. New script `npm run test-unit`; `npm test` now watches both projects. First tests: `src/core/props.test.ts` (prop definitions and attribute naming), `src/core/kpzi-element.test.ts` (generated accessors, reflection, `update` calls, shadow options, shared and fallback stylesheets, `defineElement`) and `src/core/react.test.tsx` (the React adapter's attribute mapping, falsy removal, pass-through, ref and events): 32 tests. `AGENTS.md`, the testing role, the `interaction-testing` skill and the `kpzi-testing` agent now require unit tests for changes to core and utils.
- **Interaction tests with the Component Object Model.** Storybook's Vitest addon (`@storybook/addon-vitest`, Vitest 4 browser mode, headless Chromium through Playwright) runs every story as a test: render, play function and a11y checks (still `test: 'todo'`). New scripts: `npm run test-storybook` (run once), `npm test` (watch), and a `postinstall` that runs `playwright install chromium`, so `npm install` also fetches the test browser. A failed download (offline, blocked network) only prints a warning and does not fail the install; `npm install --ignore-scripts` skips it. `vitest.config.ts` pre-bundles React to avoid a duplicate-React error on the first run. `src/testing/` holds the `KpziComponentObject` base class and the `inTheme()` story helper (not exported from `src/index.ts`). `KpziButtonObject` (`src/components/button/kpzi-button.object.ts`) finds buttons by accessible name and wraps state (`isDisabled`, `isLoading`, `isFocused`, `isFocusVisible`, `announcement`, `theme`) and actions (`click`, `focus`, `pressEnter`, `pressSpace`). `KpziButton.interactions.stories.tsx` covers click, loading blocking activation, disabled, form submit and reset, and keyboard, each in light and dark (10 stories). A new **kpzi-testing** role (`.agents/AGENT_TASKS.md`, `.claude/agents/kpzi-testing.md`) and the `interaction-testing` skill make component objects and passing interaction tests in both themes part of the completion rule in `AGENTS.md`. Known limit: user-event's Tab does not walk into shadow roots, so Tab order stays a manual accessibility check.
- **Light and dark themes.** Every semantic colour now has a light and a dark value: `value` and `darkValue` in `tokens.json`, emitted as `light-dark(<light>, <dark>)` in `tokens.css`. Dark uses the Material 3 baseline dark scheme with the same purple primary (canvas #141218, action #D0BCFF, on-action #381E72). New primitives: `neutral-4`, `neutral-6`, `neutral-12`, `neutral-22`, and provisional `green-400`, `amber-400`, `red-400`. The page follows the OS (`color-scheme: light dark`); `data-kpzi-theme="light" | "dark"` forces a theme on `<html>` or on a section. Components need no theme code, including inside shadow roots. The light theme renders pixel-identical to before. Storybook has a **Theme** toolbar (System, Light, Dark) and a **Light and dark** story. The dark contrast record is in `foundations.md` and `Button.mdx`. The rule that every change works in both themes is recorded in `AGENTS.md`, `.agents/AGENT_TASKS.md`, the `karpouzi-design-system`, `theming-system` and `accessibility-audit` skills, and the agent role files. Requires `light-dark()` support (Chrome/Edge 123, Firefox 120, Safari 17.5).
- **Tokens: Material 3 visual reference with a purple primary.** `.agents/design-system/tokens.json` (source of truth), mirrored by hand in `src/styles/tokens.css`.
  - Palette primitives (`--kpzi-palette-*`): M3 baseline purple tones 10 to 95 (`purple-40` #6750A4 is the primary), M3 neutrals and neutral variants, plus provisional status hues. Components must not consume primitives.
  - Semantic colour (`--kpzi-color-*`): `canvas`, `surface`, `surface-raised`, `surface-disabled`, `transparent`, `text`, `text-muted`, `text-disabled`, `border`, `border-strong`, `action`, `action-hover`, `action-active`, `action-subtle`, `action-subtle-hover`, `action-subtle-active`, `on-action`, `focus`, `success`, `warning`, `danger`.
  - Spacing (`--kpzi-space-1` to `--kpzi-space-16`, 4px base), shape (`--kpzi-radius-*`, `--kpzi-border-width-thin`), control heights (`--kpzi-control-height-sm|md`), focus ring (`--kpzi-focus-ring-color|width|offset`), font primitives (`--kpzi-font-*`), type roles `--kpzi-type-body` and `--kpzi-type-label` with longhand parts, and motion (`--kpzi-motion-duration-fast|normal`, `--kpzi-motion-easing-standard`). All duration tokens collapse to 0ms under `prefers-reduced-motion: reduce`.
  - Button component tokens (`--kpzi-button-*`): shared (`gap`, `radius`, `border-width`, `transition-duration`, `transition-easing`, `focus-ring-*`), per size (`md`, `sm`: `min-height`, `padding-inline`, `padding-block`, `label`) and per variant (`primary`, `secondary`, `tertiary`: `background`, `text` and `border`, each with `-hover`, `-active` and `-disabled`). They alias semantic tokens only.
  - Foundations: visual-reference mapping (KPZI semantic token to M3 role), token naming rules, motion rules, action hierarchy and a contrast record in `.agents/design-system/foundations.md`.
- **`<kpzi-button>` Web Component** (`src/components/button/`). Form-associated and wraps a native `<button>`. Attributes and properties: `variant` (`primary | secondary | tertiary`, default `secondary`), `size` (`md | sm`, default `md`), `type` (`button | submit | reset`, default `button`), `disabled`, `loading`, `full-width` / `fullWidth`, `name`, `value`, `label` (accessible-name override, applied as the inner button's `aria-label`), `loading-label` / `loadingLabel` (default `"Loading"`, must be localised), and a read-only `form`. When `loading` becomes true, a visually hidden polite live region (`role="status"`) in the shadow root announces the `loading-label`. It is cleared when loading ends, and result messages remain the page's job. CSS parts: `button`, `label`, `spinner`. Registration is idempotent. Exports: `KpziButton`, `KPZI_BUTTON_TAG`, `KPZI_BUTTON_DEFAULT_VARIANT`, `KPZI_BUTTON_DEFAULT_SIZE`, `KPZI_BUTTON_DEFAULT_TYPE`, `KPZI_BUTTON_DEFAULT_LOADING_LABEL`, and the types `KpziButtonVariant`, `KpziButtonSize` and `KpziButtonType`. All are re-exported from `src/index.ts`.
- **React adapter** `KpziButton` and `KpziButtonProps` in `src/components/button/react.tsx`. It is a thin wrapper that maps `fullWidth` to `full-width`, `label` to `label` and `loadingLabel` to `loading-label`, and forwards `ref` to the host. It is not exported from `src/index.ts`, so the core entry has no React dependency. JSX typings for direct `<kpzi-button>` use are in `src/components/button/jsx.d.ts`.
- **Button documentation and specimens.** `src/components/button/Button.mdx` covers usage, anti-patterns, anatomy, variants, sizes, states, behaviour, content, responsive behaviour, accessibility, the contrast record, the API, styling hooks, known limitations and open decisions. `KpziButton.stories.tsx` has these stories: Playground, Variants, Sizes, States, Long label, Full width, In form, Action group, Loading announcement, Accessible name override and React adapter.

### Changed

- **Storybook UI follows the OS light or dark preference.** The sidebar, toolbar and docs pages use KPZI-coloured light and dark Storybook themes (`.storybook/kpzi-storybook-themes.ts`). The UI switches live when the OS setting changes; docs pages pick it up on reload. A dark-sidebar logo variant (`brand/karpouzi-logo-dark.svg`, light wordmark) is used in dark.
- **Three-layer architecture: HTML/CSS, Web Component, React.** Button's visual styles moved out of the component into a standalone HTML/CSS layer, `src/components/button/button.css`: BEM classes on a native `<button>` (`.kpzi-button`, `--primary | --secondary | --tertiary`, `--md | --sm`, `--full-width`, `__label`, `__spinner`), states from `:disabled` and `[aria-busy='true']`, tokens only and no shadow-only selectors. `src/styles/components.css` collects the layer for plain-HTML pages, and Storybook loads it. `<kpzi-button>` renders the same classes in its shadow root and adopts that stylesheet, plus a small host-only sheet (`:host` display rules, the live region). Rendering is pixel-identical in every existing story. A new **HTML/CSS** story and docs section show the plain-HTML usage. The rule is recorded in `AGENTS.md`, `.agents/AGENT_TASKS.md`, the `karpouzi-design-system` skill, `foundations.md` (class naming) and the `kpzi-component`, `kpzi-docs` and `kpzi-foundations` agents.
  - The inner button's internal `data-variant` / `data-size` attributes and the `button`, `label` and `spinner` class names are replaced by the `.kpzi-button` classes. CSS parts are unchanged.
  - `KpziElement` accepts a list of stylesheets (`styles: [layer, host]`).
- **`KpziElement` base class** (`src/core/`). Components now declare their attribute/property API once, as a prop schema (`bool()`, `str()`, `oneOf()`). The base generates `observedAttributes` and reflecting accessors, adopts one shared stylesheet per component (with a `<style>` fallback) and calls `update(changed)` when a prop changes. `defineElement()` replaces hand-written idempotent registration. `src/core/react.ts` derives React adapter props (`KpziReactProps`, `createReactAdapter`) and JSX attribute types (`KpziJsxAttributes`) from the same schema. The core is not exported from `src/index.ts` yet.
- **`<kpzi-button>` moved onto `KpziElement`.** Its schema is `buttonProps` in `kpzi-button.ts`; `react.tsx` and `jsx.d.ts` are now derived from it. Behaviour is unchanged except:
  - `full-width`, `name` and `value` are now observed attributes (no visible effect).
  - Setting a string or enum property to `null` or `undefined` removes the attribute. Before, it wrote the text `"undefined"`. This fixes a bug where clearing `label` on the React adapter set the inner button's accessible name to "undefined".
  - The React adapter now also accepts standard HTML attributes (`style`, `data-*`) and event handlers, and omits empty `name` and `value`. `aria-label` stays excluded.
- **`src/styles/global.css`** now imports `tokens.css` and uses the new semantic tokens. The previous `--kpzi-primary*` custom properties are gone (see Migration).
- **Storybook loads MDX.** `.storybook/main.ts` picks up `src/**/*.mdx` as well as stories, and registers `@storybook/addon-docs` and `@storybook/addon-a11y`.
- **Storybook background uses a token.** `.storybook/preview.ts` refers to `var(--kpzi-color-canvas)`, and `global.css` paints `:root` and `body` with `--kpzi-color-canvas`.

### Migration

**BREAKING (pre-1.0):** the old Material-style custom properties in `global.css` were removed without a compatibility alias. Replace them with the semantic tokens below.

| Old | New token |
| --- | --- |
| `--kpz-primary` | `--kpzi-color-action` |
| `--kpz-primary-hover` | `--kpzi-color-action-hover` |
| `--kpz-on-primary` | `--kpzi-color-on-action` |
| `--kpz-primary-container` | `--kpzi-color-action-subtle` |
| `--kpz-on-primary-container` | no direct equivalent; use `--kpzi-color-text` or `--kpzi-color-action-active` by context |
| `--kpz-surface` | `--kpzi-color-surface` (page: `--kpzi-color-canvas`) |
| `--kpz-surface-container`, `--kpz-surface-container-high` | `--kpzi-color-surface-raised` |
| `--kpz-on-surface` | `--kpzi-color-text` |
| `--kpz-on-surface-variant` | `--kpzi-color-text-muted` |
| `--kpz-outline` | `--kpzi-color-border-strong` |
| `--kpz-outline-variant` | `--kpzi-color-border` |
| `--kpz-error` | `--kpzi-color-danger` |
| `--kpz-focus` | `--kpzi-focus-ring-color` |

- Do not map old variables to `--kpzi-palette-purple-*`. Primitives are not part of the consumable API.
- For buttons, override `--kpzi-button-*` component tokens instead of colour variables.
- The primary is M3 purple (#6750A4); neutrals and hover shades changed. Re-check any custom colour pairings against the contrast record in `foundations.md`.
- **BREAKING (pre-1.0): `aria-label` on `<kpzi-button>` is no longer forwarded.** Host `aria-label` is ignored and logs a one-time `console.warn`. Replace `<kpzi-button aria-label="…">` with `<kpzi-button label="…">`. In React, replace the adapter's `aria-label` prop with `label`. The override should start with the visible label text (WCAG 2.5.3 Label in Name).
- Set `loading-label` (React: `loadingLabel`) to localised text wherever `loading` is used. The English default `"Loading"` is only a fallback.
- `<kpzi-button>` needs `tokens.css` (or `global.css`) loaded at `:root`. Without it the button has no colours or sizing.

### Known limitations and open decisions

The full lists are in `src/components/button/Button.mdx` ("Known limitations" and "Open decisions") and `.agents/design-system/foundations.md` ("Unresolved decisions"). In summary:

- **Decided:** the default variant is `secondary`. The button announces its `loading-label` through a polite live region when loading starts, and the page announces the outcome (success or error). The accessible-name override is a dedicated `label` attribute; host `aria-label` is not forwarded.
- **Still open** (tracked as [`decision` issues](https://github.com/maikel-bakker/kpz-design-system/issues?q=is%3Aissue+is%3Aopen+label%3Adecision)): spinner tokens, action-group order and alignment, hover fill on `surface-raised`, hyphenation, and tertiary inline padding.
- **Not built yet:** `href` and icons (waiting on an icon system), a destructive variant, dark and high-contrast themes, loading Roboto as a web font, and a token build step (`tokens.css` is kept in sync with `tokens.json` by hand).
- **Form limitations:** implicit (Enter-key) submission bypasses `<kpzi-button>`, `new FormData(form, submitter)` does not accept it, and `form*` submit overrides are not supported.
- **Not yet tested:** forced-colours mode has only been checked in emulation, and there is no SSR or declarative shadow DOM output.
- **Storybook:** the a11y addon runs with `test: 'todo'`, so violations are reported but do not fail.
