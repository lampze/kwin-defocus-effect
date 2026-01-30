## 现状

刷到了 emacs-china 里的[这个](https://emacs-china.org/t/vibe-coding/30816/37)帖子。我用 kwin script 的方式始终没有成功应用上 frag 文件。

所以自己尝试开发，用的 C++ 插件的形式，把 [kwin](https://github.com/KDE/kwin) 仓库下的 invert 插件直接**暴力**拿了出来。

frag 文件中好像不能使用循环的方式，不然会有很严重的拖影，应该是性能太差了。

当然还是和 [refractify](https://refractify.io/) 的效果有些差距，还要调整 frag 文件，有兴趣的兄弟可以尝试一下。~~调试太麻烦了，已经不想弄了~~

**安装这个插件可能会导致桌面崩掉**，必需要有基本的系统救援能力。

## 安装

编译依赖可以参考 [kwin](https://github.com/KDE/kwin) ~~我用的Gentoo，依赖都有~~

编译安装命令：
```bash
git clone https://github.com/lampze/kwin-defocus-effect.git
cd kwin-defocus-effect
mkdir build
cd build
cmake ..
make
make install
```

~~安装可能有问题（我也没有测试）~~\
把 defocus.so 文件放置到 `/usr/lib64/qt6/plugins/kwin/effects/plugins` 即可

## 使用
在 Plasma 设置中启用桌面特效 - 无障碍功能 - Defocus

然后按 `Ctrl + Meta + i` 即可
