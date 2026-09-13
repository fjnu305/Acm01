package org.fjnu305.acm01.config;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.context.annotation.Configuration;

@Configuration
@MapperScan("org.fjnu305.acm01.**.mapper")
public class MybatisConfig {
}
