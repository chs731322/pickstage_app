import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, TextInput, View, type FlatListInstance } from 'react-native';

import { AppText } from '@/components/AppText';
import { EmptyState } from '@/components/EmptyState';
import { TOP_BUTTON_OFFSET, ToTopButton } from '@/components/ToTopButton';
import { FilterPill } from '@/components/FilterPill';
import { useVenueList, venueGroupOf, VENUE_REGIONS, type VenueListItem } from '@/features/venues';
import { seatViewUrl } from '@/lib/seatView';
import { colors, fontFamily, MAX_FONT_SCALE, radius, spacing } from '@/theme';

const collator = new Intl.Collator('ko');
const SORT_OPTIONS = [
  { value: 'count', label: '공연 많은 순' },
  { value: 'name', label: '가나다순' },
] as const;

// 공연장 목록: 지역으로 거르고 이름으로 검색한다. 기본은 공연 많은 순 (사진 대신 예정 공연 포스터)
// title: 맨 위에 놓을 제목 영역(탭에서 쓸 때), topPadding: 위에 비워둘 높이
export function VenueList({ title, topPadding = 0 }: { title?: ReactNode; topPadding?: number }) {
  const listRef = useRef<FlatListInstance>(null);
  const [showTop, setShowTop] = useState(false);
  const [region, setRegion] = useState('전체');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<(typeof SORT_OPTIONS)[number]['value']>('count');
  const { data, isPending, error, refetch, isRefetching } = useVenueList(region);

  // 공연 많은 순은 서버가 준 순서 그대로, 가나다순은 초성 묶음 순서로 이어 보여준다
  const venues = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    const filtered = (data ?? []).filter((v) => !keyword || v.name.toLowerCase().includes(keyword) || (v.address ?? '').toLowerCase().includes(keyword));
    if (sort === 'count') return filtered;
    const groups = new Map<string, VenueListItem[]>();
    [...filtered].sort((a, b) => collator.compare(a.name, b.name)).forEach((v) => {
      const key = venueGroupOf(v.name);
      groups.set(key, [...(groups.get(key) ?? []), v]);
    });
    return [...groups.values()].flat();
  }, [data, query, sort]);

  const header = (
    <View style={styles.header}>
      {title}
      <View style={styles.search}>
        <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} tintColor={colors.textMuted} size={20} />
        <TextInput maxFontSizeMultiplier={MAX_FONT_SCALE}
          value={query}
          onChangeText={setQuery}
          placeholder="공연장 이름이나 주소로 찾기"
          placeholderTextColor={colors.textMuted}
          autoCorrect={false}
          returnKeyType="search"
          style={styles.searchInput}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="검색어 지우기">
            <SymbolView name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }} tintColor={colors.clearButton} size={20} />
          </Pressable>
        ) : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillsScroll} contentContainerStyle={styles.pills}>
        {VENUE_REGIONS.map((r) => (
          <FilterPill key={r} label={r} active={region === r} onPress={() => setRegion(r)} />
        ))}
      </ScrollView>
      {!isPending && !error ? (
        <View style={styles.countRow}>
          <AppText size={14} color={colors.textMuted}>
            공연장 {venues.length}곳
          </AppText>
          <View style={styles.sorts}>
            {SORT_OPTIONS.map((option) => (
              <Pressable
                key={option.value}
                onPress={() => setSort(option.value)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityState={{ selected: sort === option.value }}>
                <AppText
                  size={14}
                  weight={sort === option.value ? 'bold' : 'medium'}
                  color={sort === option.value ? colors.text : colors.textMuted}>
                  {option.label}
                </AppText>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={styles.list}>
    <FlatList
      ref={listRef}
      scrollEventThrottle={100}
      onScroll={(event) => setShowTop(event.nativeEvent.contentOffset.y > TOP_BUTTON_OFFSET)}
      style={styles.list}
      data={venues}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={[styles.content, { paddingTop: topPadding }]}
      ListHeaderComponent={header}
      renderItem={({ item }) => <VenueRow venue={item} />}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      refreshing={isRefetching}
      onRefresh={refetch}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={
        isPending ? (
          <ActivityIndicator color={colors.brand} style={styles.state} />
        ) : (
          <EmptyState
            variant={error ? 'error' : 'empty'}
            title={error ? '공연장 목록을 불러오지 못했어요' : '조건에 맞는 공연장이 없어요'}
            description={error ? '아래로 당겨서 다시 시도해보세요.' : '검색어나 지역을 바꿔보세요.'}
          />
        )
      }
    />
      {showTop && venues.length > 0 ? <ToTopButton onPress={() => listRef.current?.scrollToOffset({ offset: 0, animated: true })} /> : null}
    </View>
  );
}

// "2027-03-01" -> "3.1"
const shortDate = (date?: string | null) => (date ? date.split('-').slice(1).map(Number).join('.') : '');

// 공연장 한 줄: 이름, 가까운 공연, 예정 공연 포스터 (폰은 좁아서 포스터를 글 아래에 둔다)
function VenueRow({ venue }: { venue: VenueListItem }) {
  const posters = venue.posters ?? [];
  const count = venue.upcomingCount ?? 0;
  return (
    <Pressable
      onPress={() => router.push(`/venue/${venue.id}`)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${venue.name} 공연장 보기`}>
      <View style={styles.nameRow}>
        <AppText weight="bold" size={16} numberOfLines={1} style={styles.name}>
          {venue.name}
        </AppText>
        {seatViewUrl(venue.name) ? (
          <View style={styles.chip}>
            <AppText weight="bold" size={12} color={colors.brandStrong}>
              3D 시야
            </AppText>
          </View>
        ) : null}
      </View>
      <AppText size={13} color={colors.textSecondary}>
        {[venue.region, count > 0 ? `예정 ${count}` : '예정 공연 없음'].filter(Boolean).join(' · ')}
      </AppText>
      {venue.nextTitle ? (
        <AppText weight="semibold" size={14} numberOfLines={1} style={styles.next}>
          {shortDate(venue.nextStartDate)} {venue.nextTitle}
        </AppText>
      ) : null}
      {posters.length > 0 ? (
        <View style={styles.posters}>
          {posters.map((uri, i) => (
            <Image key={`${uri}-${i}`} source={{ uri }} style={styles.poster} contentFit="cover" transition={150} />
          ))}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 지역 칩 줄은 화면 양끝까지 넘겨 보도록 안쪽 여백만큼 바깥으로 넓힌다
  pillsScroll: { marginHorizontal: -spacing.md, flexGrow: 0 },
  pills: { gap: spacing.sm, paddingHorizontal: spacing.md },
  row: { gap: 2, padding: spacing.md, marginBottom: spacing.sm, borderRadius: radius.lg, backgroundColor: colors.card },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { flexShrink: 1 },
  chip: { paddingHorizontal: spacing.sm, paddingVertical: 1, borderRadius: radius.pill, backgroundColor: colors.brandTint },
  next: { marginTop: spacing.sm },
  posters: { flexDirection: 'row', gap: 6, marginTop: spacing.sm },
  poster: { width: 62, height: 82, borderRadius: radius.sm, backgroundColor: colors.surface },
  list: { flex: 1, backgroundColor: colors.pageBg },
  content: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  header: { gap: spacing.md, paddingBottom: spacing.sm },
  countRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sorts: { flexDirection: 'row', gap: spacing.md },
  search: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48, paddingHorizontal: spacing.md, borderRadius: radius.pill, backgroundColor: colors.card },
  searchInput: { flex: 1, fontFamily: fontFamily.regular, fontSize: 16, color: colors.text, paddingVertical: 0 },
  pressed: { opacity: 0.85 },
  state: { marginTop: spacing.xl },
  center: { textAlign: 'center', lineHeight: 24 },
});
