#include "colormanagement.glsl"
#include "saturation.glsl"

uniform sampler2D sampler;
uniform vec4 modulation;
// 必须传入纹理的分辨率（例如 vec2(1920.0, 1080.0)）
uniform vec2 textureSize; 

varying vec2 texcoord0;

void main()
{
    vec2 texelSize = 1.0 / textureSize;
    vec4 accumulatedColor = vec4(0.0);
    float totalWeight = 0.0;

    // 模糊参数设置
    // radius 越大越模糊，但性能消耗呈平方级增长
    const int radius = 3; 
    float sigma = float(radius) * 0.5; // 标准差决定模糊的平滑度

    // 1. 高斯模糊采样循环
    for (int x = -radius; x <= radius; x++) {
        for (int y = -radius; y <= radius; y++) {
            // 计算偏移量
            vec2 offset = vec2(float(x), float(y)) * texelSize;
            vec4 sampleColor = texture2D(sampler, texcoord0 + offset);
            
            // 关键：先转为线性空间 (Nits) 再进行加权平均
            sampleColor = sourceEncodingToNitsInDestinationColorspace(sampleColor);
            
            // 计算高斯权重
            float weight = exp(-(float(x*x + y*y)) / (2.0 * sigma * sigma));
            
            accumulatedColor += sampleColor * weight;
            totalWeight += weight;
        }
    }

    // 归一化颜色
    vec4 tex = accumulatedColor / totalWeight;

    // 2. 应用饱和度调整 (在 Nits 空间进行)
    tex = adjustSaturation(tex);

    // 3. 应用调制颜色 (Modulation)
    // 通常 modulation 包含颜色滤镜和不透明度
    tex *= modulation;

    // 4. 输出到目标编码空间 (如从 Nits 转回 sRGB 或 HDR10)
    gl_FragColor = nitsToDestinationEncoding(tex);
}
