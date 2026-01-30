#version 140

#include "colormanagement.glsl"
#include "saturation.glsl"

uniform sampler2D sampler;
uniform vec4 modulation;

in vec2 texcoord0;
out vec4 fragColor;

// --- 论文适配参数 ---
// 强度：1.0 为全模糊，0.8 左右能保持较好的文字可读性（类似浏览器插件效果）
const float STRENGTH = 0.85; 

// 模糊半径：根据 1080p 屏幕物理尺寸微调
// 论文中的“红在焦点”滤镜，绿色只需极轻微离焦，蓝色需明显离焦
const float G_RADIUS = 0.8; 
const float B_RADIUS = 2.2; 

void main()
{
    vec2 size = vec2(textureSize(sampler, 0));
    vec2 step = vec2(1.0) / size;

    // 1. 采样中心原色
    vec4 center = texture(sampler, texcoord0);

    // --- 红色通道：绝对清晰，不参与采样混合 ---
    float r_final = center.r;

    // --- 绿色通道：极轻微模糊 ---
    vec2 g_off = step * G_RADIUS;
    float g_blur = center.g * 0.4;
    g_blur += texture(sampler, texcoord0 + vec2(g_off.x, 0.0)).g * 0.15;
    g_blur += texture(sampler, texcoord0 + vec2(-g_off.x, 0.0)).g * 0.15;
    g_blur += texture(sampler, texcoord0 + vec2(0.0,  g_off.y)).g * 0.15;
    g_blur += texture(sampler, texcoord0 + vec2(0.0, -g_off.y)).g * 0.15;
    
    // 按照插件逻辑混合：(1-S)*原色 + S*模糊色
    float g_final = mix(center.g, g_blur, STRENGTH);

    // --- 蓝色通道：模拟色差离焦 ---
    vec2 b_off = step * B_RADIUS;
    float b_blur = center.b * 0.2;
    // 十字采样
    b_blur += texture(sampler, texcoord0 + vec2(b_off.x, 0.0)).b * 0.1;
    b_blur += texture(sampler, texcoord0 + vec2(-b_off.x, 0.0)).b * 0.1;
    b_blur += texture(sampler, texcoord0 + vec2(0.0,  b_off.y)).b * 0.1;
    b_blur += texture(sampler, texcoord0 + vec2(0.0, -b_off.y)).b * 0.1;
    // 对角线采样
    vec2 b_diag = b_off * 0.707;
    b_blur += texture(sampler, texcoord0 + vec2( b_diag.x,  b_diag.y)).b * 0.1;
    b_blur += texture(sampler, texcoord0 + vec2(-b_diag.x, -b_diag.y)).b * 0.1;
    b_blur += texture(sampler, texcoord0 + vec2( b_diag.x, -b_diag.y)).b * 0.1;
    b_blur += texture(sampler, texcoord0 + vec2(-b_diag.x,  b_diag.y)).b * 0.1;

    float b_final = mix(center.b, b_blur, STRENGTH);

    // 2. 合成结果
    vec4 combined = vec4(r_final, g_final, b_final, center.a);

    // 3. KWin 色彩管线处理
    // sourceEncodingToNitsInDestinationColorspace 处理 HDR/亮度
    vec4 tex = sourceEncodingToNitsInDestinationColorspace(combined);
    tex = adjustSaturation(tex);
    
    // 应用透明度调制
    tex *= modulation;

    // 输出前转换回显示器编码
    fragColor = nitsToDestinationEncoding(tex);
}
