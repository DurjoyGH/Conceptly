#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// Compares with looking ahead from every day. A small range of values gives many equal days.
int main() {
    Random random(19);
    for (int round = 0; round < 5000; ++round) {
        const std::vector<int> temperatures = random.ints(random.between(0, 12), -3, 3);
        const int size = static_cast<int>(temperatures.size());
        std::vector<int> expected(size, 0);
        for (int day = 0; day < size; ++day) {
            for (int later = day + 1; later < size; ++later) {
                if (temperatures[later] > temperatures[day]) {
                    expected[day] = later - day;
                    break;
                }
            }
        }
        CHECK(daysUntilWarmer(temperatures) == expected);
    }

    CHECK((daysUntilWarmer({20, 20, 21}) == std::vector<int>{2, 1, 0}));

    // The largest size: falling, then one hot day that answers everybody.
    std::vector<int> falling(100000);
    for (int i = 0; i < 99999; ++i) falling[i] = -i;
    falling[99999] = 1;
    CHECK(daysUntilWarmer(falling)[0] == 99999);
}
