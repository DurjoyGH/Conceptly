#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// Keeps only the brackets, then deletes neighboring pairs until nothing changes.
bool balancedByDeleting(const std::string& source) {
    std::string brackets;
    for (char c : source) {
        if (std::string("()[]{}").find(c) != std::string::npos) brackets += c;
    }
    bool changed = true;
    while (changed) {
        changed = false;
        for (const std::string pair : {"()", "[]", "{}"}) {
            const std::size_t at = brackets.find(pair);
            if (at == std::string::npos) continue;
            brackets.erase(at, 2);
            changed = true;
        }
    }
    return brackets.empty();
}

int main() {
    Random random(5);
    int balanced = 0;
    for (int round = 0; round < 20000; ++round) {
        const std::string source = random.letters(random.between(0, 8), "()[]{}a");
        const bool expected = balancedByDeleting(source);
        balanced += expected;
        CHECK(isBalanced(source) == expected);
    }
    CHECK(balanced > 100);
    CHECK(isBalanced(""));
    CHECK(isBalanced("a()"));
    CHECK(!isBalanced("a)"));
    CHECK(!isBalanced("f(x"));
    CHECK(isBalanced(std::string(100000, '(') + std::string(100000, ')')));
}
