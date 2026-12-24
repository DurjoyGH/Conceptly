#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// The simplest correct cache: a vector ordered from least to most recently used.
class SlowCache {
public:
    explicit SlowCache(std::size_t capacity) : capacity_(capacity) {}

    std::optional<std::string> get(int key) {
        for (std::size_t i = 0; i < items_.size(); ++i) {
            if (items_[i].first != key) continue;
            const auto item = items_[i];
            items_.erase(items_.begin() + static_cast<std::ptrdiff_t>(i));
            items_.push_back(item);
            return item.second;
        }
        return std::nullopt;
    }

    void put(int key, const std::string& value) {
        if (get(key)) {
            items_.back().second = value;
            return;
        }
        items_.push_back({key, value});
        if (items_.size() > capacity_) items_.erase(items_.begin());
    }

private:
    std::size_t capacity_;
    std::vector<std::pair<int, std::string>> items_;
};

int main() {
    Random random(29);
    for (int round = 0; round < 600; ++round) {
        const std::size_t capacity = static_cast<std::size_t>(random.between(0, 6));
        LruCache cache(capacity);
        SlowCache slow(capacity);
        for (int step = 0; step < 80; ++step) {
            const int key = random.between(-4, 5);
            if (random.between(0, 1) == 0) {
                CHECK(cache.get(key) == slow.get(key));
            } else {
                const std::string value = random.letters(2, "abc");
                cache.put(key, value);
                slow.put(key, value);
            }
        }
        for (int key = -4; key <= 5; ++key) CHECK(cache.get(key) == slow.get(key));
    }

    LruCache none(0);
    none.put(1, "A");
    CHECK(!none.get(1));

    LruCache one(1);
    one.put(1, "A");
    one.put(1, "B");
    CHECK(one.get(1) == "B");
    one.put(2, "C");
    CHECK(!one.get(1) && one.get(2) == "C");

    // Many rehashes while pointers are in use.
    LruCache large(20000);
    for (int key = 0; key < 50000; ++key) large.put(key, std::to_string(key));
    CHECK(!large.get(29999));
    CHECK(large.get(30000) == "30000");
    CHECK(large.get(49999) == "49999");
}
