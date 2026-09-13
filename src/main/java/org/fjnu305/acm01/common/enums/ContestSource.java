package org.fjnu305.acm01.common.enums;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum ContestSource {

    CODEFORCES("codeforces"),
    ATCODER("atcoder"),
    NOWCODER("nowcoder"),
    LUOGU("luogu"),
    CCPC("ccpc"),
    ICPC("icpc"),
    LANQIAO("lanqiao");

    private final String value;
}
