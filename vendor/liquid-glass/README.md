Liquid Glass UI by Bilal Gürsen, distributed under the MIT license in this directory.
These three source files come from [upstream commit ce60ac1](https://github.com/bilalgursen/liquid-glass/tree/ce60ac1563d41a28db965233eeb793e6608b7774/src/components/liquid-glass).
Jimmyflix uses the renderer and its backdrop sampler with the existing native links and buttons.
The two dot-all patterns in the sampler use equivalent ES2017 syntax to match Jimmyflix's TypeScript target.
The renderer also detects the initial hover when a poster lens mounts under a mouse already over its trigger.
Jimmyflix supplies a lower hover strength for posters while keeping the library's press and pulse strengths.
