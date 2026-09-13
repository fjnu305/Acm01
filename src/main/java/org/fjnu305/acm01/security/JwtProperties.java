package org.fjnu305.acm01.security;
import jakarta.annotation.PostConstruct;
import lombok.Data;
import org.fjnu305.acm01.common.JwtSecretFileUtil;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "jwt")
public class JwtProperties {

    /** 密钥 */
    private String secret;

    private Long expiration = 86400000L;

    /** Token前缀 */
    private String tokenPrefix = "Bearer ";

    @PostConstruct
    private void initSecret(){
        secret = JwtSecretFileUtil.getSecretFromFile();
    }
}
