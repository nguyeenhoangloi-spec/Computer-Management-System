# Hệ thống Icon Độc bản Chuẩn Instagram × Apple — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thay toàn bộ ~75 icon bọc `lucide-react` trong `@qltsbv/web` bằng bộ 81 SVG vẽ tay đồng bộ chuẩn Instagram × Apple (lưới `24×24`, nét `1.85px`, bo góc hữu cơ), hỗ trợ chuyển trạng thái `Outline ↔ Solid` khoét khoảng âm (`evenodd`) + micro-pop GPU nhẹ, và xóa sạch 100% trùng lặp icon trên toàn hệ thống.

**Architecture:** Tách thư viện icon thành 5 module theo trách nhiệm dưới `apps/qltsbv-web/src/components/icons/` (`icon-base.tsx`, `icons-navigation.tsx`, `icons-hardware.tsx`, `icons-actions.tsx`, `icons-status.tsx`) và export lại qua barrel `qltsbv-icons.tsx` để bảo toàn 100% hợp đồng API cũ cộng thêm 6 icon độc bản mới (`ItHardware`, `CategoryStack`, `Cube3D`, `BarChartStats`, `Peripherals`, `ServerStack`). Nối prop `filled` tới Sidebar, Command Palette `Ctrl+K`, 4 cụm `MacSegmentedControl`, `MacSearchInput`, thanh điều khiển 3D và thanh công cụ `/may-tinh`.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, Radix UI, Chrome DevTools MCP (xác minh trực quan). Không thêm/gỡ gói npm nào.

**Spec:** `docs/superpowers/specs/2026-12-10-instagram-bespoke-icon-system-design.md`

## Global Constraints

- **Không thay đổi dependencies (`PACKAGE_CHANGES: ask`):** Không cài thêm hay gỡ `lucide-react` trong `package.json`; chỉ gỡ import `lucide-react` khỏi `apps/qltsbv-web/src/components/icons/`.
- **Git chỉ đọc (`GIT_MODE: read-only`):** Không chạy lệnh `git add`/`git commit` trong kế hoạch này (các bước commit của template `writing-plans` được bỏ qua có chủ đích).
- **Production build theo yêu cầu (`PRODUCTION_BUILD: on-request`):** Không chạy `next build`; xác minh bằng `tsc --noEmit`, `eslint` và dev server `http://localhost:3001`.
- **Giữ màu thương hiệu & xám icon:** Không đổi token xanh `#0E6B45`/`#30C27D` và không đổi 46 file `bvdnc-*.svg`. Mọi SVG mới chỉ dùng `currentColor`, không hardcode màu xanh hay `fill="#ffffff"` / `fill="white"`.
- **Khoét khoảng âm an toàn SSR/bảng lớn:** 100% bản Solid dùng `fill="currentColor"` + compound path `fillRule="evenodd"` / `clipRule="evenodd"` — cấm dùng `<mask id="...">` tĩnh gây đụng ID khi lặp nhiều dòng bảng.
- **Lưới quang học thống nhất:** Mọi icon dùng `viewBox="0 0 24 24"`, `strokeWidth` mặc định `1.85` (cho phép caller truyền `strokeWidth`, ví dụ `1.15` cho `IconChimNen` hoặc `2.15` cho badge nhỏ), `strokeLinecap="round"`, `strokeLinejoin="round"`.
- **An toàn chuyển động (WCAG / `prefers-reduced-motion`):** `.mac-icon-pop` chỉ animate `transform`, chỉ chạy khi `filled` chuyển `false → true` sau lần mount đầu, không áp cho icon có transform cross-fade riêng (`Sun`/`Moon`), và bị tắt hoàn toàn trong `@media (prefers-reduced-motion: reduce)`.

## Review Focus

1. **Giật scale khi mở trang mới hoặc xung đột transform trên nút Sáng/Tối:** Nếu `.mac-icon-pop` gắn ngay khi `filled={true}` lúc vừa mount hoặc gắn lên `Sun`/`Moon` (đang dùng `scale-75 dark:scale-100`), icon sẽ nảy ngoài ý muốn hoặc vỡ hiệu ứng xoay đổi theme → kiểm tra bằng `useRef` track chuyển trạng thái `false → true` + prop `pop?: boolean` trong Task 1 và xác minh trực tiếp trong Task 7.
2. **Khoét khoảng âm bị đục màu sai trên Dark Mode / nút xanh `#0E6B45`:** Nếu lỡ dùng `fill="#fff"` thay vì `evenodd`, icon Solid trên nền tối hoặc nền xanh sẽ lộ mảng trắng → kiểm tra bằng grep tự động cấm `fill="#fff"` / `<mask` ở Task 4 và ảnh chụp Light/Dark/nút xanh ở Task 7.
3. **Caller truyền `onFocus`/`onBlur` vào `MacSearchInput` bị ghi đè:** Thêm state focus nội bộ trong `MacSearchInput` phải gọi tiếp `onFocus?.(e)` và `onBlur?.(e)` để không làm hỏng gợi ý tìm kiếm 3D trên `/tong-quan` → kiểm tra ở Task 5 & Task 7.
4. **Hợp đồng `MacIconProps` & `IconChimNen` ở kích thước lớn (`h-24`/`h-32`):** Các watermark truyền `strokeWidth={1.15}` phải giữ nét mảnh thanh thoát, không bị khóa cứng `1.85` → kiểm tra truyền `strokeWidth` xuống `<svg>` trong Task 1 & ảnh chụp `/tong-quan?cheDo=thong-ke`, `/ho-so` ở Task 7.
5. **Đổi kích thước bounding box khi chuyển `Outline ↔ Solid`:** Sidebar và `MacSegmentedControl` không được bị nhảy ngang chữ khi đổi trạng thái → mọi icon cố định `viewBox="0 0 24 24"` và kiểm tra chuyển đổi trực tiếp ở Task 7.

---

### Task 1: Icon Base Wrapper, `MacIconProps` & Micro-Pop CSS

**Files:**
- Create: `apps/qltsbv-web/src/components/icons/icon-base.tsx`
- Modify: `apps/qltsbv-web/src/app/globals.css` (add `@keyframes macIconPop` / `.mac-icon-pop` + reduced-motion disable rule)

**Interfaces:**
- Produces in `icon-base.tsx`:
  - `export type MacIconProps = SVGProps<SVGSVGElement> & { size?: number | string; filled?: boolean; pop?: boolean }`
  - `export const DEFAULT_ICON_STROKE_WIDTH = 1.85`
  - `export function MacIcon({ size, filled, pop, strokeWidth, className, children, ...props }: MacIconProps): ReactElement`
  - `export function LogoQltsbv(...)` (moved verbatim from `qltsbv-icons.tsx:108-141`)
  - `export function MacIconTile(...)` (moved verbatim from `qltsbv-icons.tsx:143-181`)
  - `export function IconChimNen(...)` (moved verbatim from `qltsbv-icons.tsx:183-213`)

- [ ] **Step 1: Create `apps/qltsbv-web/src/components/icons/icon-base.tsx`**
  - Mark `'use client'` at top because `MacIcon` uses `useRef` + `useEffect` (safe across both Client Components and imported icon wrappers — note: check if any Server Component imports `qltsbv-icons.tsx`; if yes, `'use client'` on `icon-base.tsx` is fully supported by Next.js App Router!).
  - Implement `MacIcon` with:
    - `viewBox="0 0 24 24"`, `fill="none"`, `width={size}`, `height={size}` (when `size !== undefined`), `strokeWidth={strokeWidth ?? DEFAULT_ICON_STROKE_WIDTH}`, `strokeLinecap="round"`, `strokeLinejoin="round"`, `aria-hidden={props['aria-label'] ? undefined : true}`, `data-filled={filled ? 'true' : undefined}`.
    - Transition-only pop tracking: store `prevFilledRef = useRef(Boolean(filled))`; when `pop !== false && Boolean(filled) && !prevFilledRef.current`, toggle a short CSS class `.mac-icon-pop` (cleared via `onAnimationEnd` or when `filled` returns to `false`) so it NEVER fires on initial mount and NEVER conflicts with `Sun`/`Moon` (`pop={false}`).
  - Port `LogoQltsbv`, `MacIconTile`, and `IconChimNen` unchanged from `qltsbv-icons.tsx`.

- [ ] **Step 2: Add `.mac-icon-pop` keyframe & reduced-motion guard in `apps/qltsbv-web/src/app/globals.css`**
  - Add `@keyframes macIconPop` (`0% { transform: scale(0.86); } 55% { transform: scale(1.09); } 100% { transform: scale(1); }`) and `.mac-icon-pop { animation: macIconPop 260ms var(--ease-spring-popover) both; }`.
  - Add `.mac-icon-pop { animation: none !important; transform: none !important; }` inside the existing `@media (prefers-reduced-motion: reduce)` block.

- [ ] **Step 3: Verify Task 1 compiles & lints cleanly**
  - Run: `npm.cmd --workspace=@qltsbv/web run typecheck; $tc=$LASTEXITCODE; npm.cmd --workspace=@qltsbv/web exec -- eslint src/components/icons/icon-base.tsx; $es=$LASTEXITCODE; Write-Output "TC=$tc ES=$es"; if ($tc -ne 0 -or $es -ne 0) { exit 1 }`
  - Expected: `TC=0 ES=0`.

---

### Task 2: Bespoke Navigation & View Mode Icons (20 Icons, Outline ↔ Solid)

**Files:**
- Create: `apps/qltsbv-web/src/components/icons/icons-navigation.tsx`

**Interfaces:**
- Consumes: `MacIcon`, `MacIconProps`, `DEFAULT_ICON_STROKE_WIDTH` from `./icon-base`
- Produces (20 exported React components accepting `MacIconProps`, all implementing both `filled={false}` Outline and `filled={true}` Solid evenodd cutouts):
  - **12 Sidebar Icons:** `LayoutDashboard`, `Boxes`, `Monitor`, `ItHardware`, `CategoryStack`, `MapPin`, `Building2`, `UsersRound`, `ShieldCheck`, `KeyRound`, `History`, `Settings2`
  - **8 View / Layout Icons:** `Cube3D`, `BarChartStats`, `FolderTree`, `Layers`, `Table2`, `LayoutGrid`, `Rows3`, `Columns3`

- [ ] **Step 1: Craft all 20 SVG components in `apps/qltsbv-web/src/components/icons/icons-navigation.tsx`**
  - Follow Spec Section 4 & 5.1–5.2 silhouettes verbatim:
    - `LayoutDashboard`: 4 asymmetric bento squircle tiles (`Outline` stroked rounded rects; `Solid` filled squircles with crisp spacing).
    - `Boxes`: Single sculpted rounded asset box with soft lid seam + front label tick (`Solid`: filled box with `evenodd` lid-seam + label cutout).
    - `Monitor`: Sleek Apple display silhouette with clean bezel, subtle bottom bar & curved stand (`Solid`: filled screen with `evenodd` inner highlight/chin line + bold stand).
    - `ItHardware`: Rounded router/network hub base with 2 port indicator dots + dual smooth radio arcs above (`Solid`: filled chassis with `evenodd` port cutouts + bold signal arcs).
    - `CategoryStack`: Layered rounded category card in front with index tab + offset rear card peeking above (`Solid`: filled front folder card with `evenodd` label bar + crisp rear layer).
    - `MapPin`: Soft teardrop pin with generous circular center (`Solid`: `evenodd` compound teardrop minus center circle).
    - `Building2`: Hospital building silhouette (tall center tower + lower side wings + medical cross on upper facade; `Solid`: `evenodd` building cutout with crisp transparent medical cross & entrance).
    - `UsersRound`: Organic foreground person + secondary person slightly right/behind (`Solid`: filled foreground + crisp negative-space separation to secondary silhouette).
    - `ShieldCheck`: Soft rounded shield with rounded inner check (`Solid`: `evenodd` shield minus check stroke cutout).
    - `KeyRound`: Sculpted circular bow key angled 45° with rounded teeth (`Solid`: `evenodd` circular bow minus keyhole + bold shaft/teeth).
    - `History`: Circular timeline arc with soft arrow tip & clock hands (`Solid`: heavier optical stroke `sw + 0.45` + solid center pivot & filled arrowhead).
    - `Settings2`: 6-petal rounded precision Apple gear (`Solid`: `evenodd` gear body minus generous center aperture).
    - `Cube3D`: Isometric architectural 3D cube with crisp inner Y-edges (`Solid`: filled isometric shell with `evenodd` bright facet separator lines so 3D depth reads unmistakably).
    - `BarChartStats`: 3 ascending rounded pill bars over subtle baseline (`Solid`: filled rounded pill bars + bold baseline).
    - `FolderTree`: Branching rounded-node tree (root node + 2 rounded child cards; `Solid`: filled root & leaf squircles + bold curved connectors).
    - `Layers`: 3 stacked rounded isometric planes (`Solid`: filled top plane + bold clean mid/bottom strata).
    - `Table2`: Rounded table frame with header row & clean dividers (`Solid`: filled header band + bold frame & row cues).
    - `LayoutGrid`: Symmetric 2×2 soft squircle grid (`Solid`: 4 filled equal squircles).
    - `Rows3` & `Columns3`: 3 horizontal / 3 vertical soft-rounded tracks (`Solid`: filled rounded tracks).

- [ ] **Step 2: Verify Task 2 compiles & lints cleanly**
  - Run: `npm.cmd --workspace=@qltsbv/web run typecheck; $tc=$LASTEXITCODE; npm.cmd --workspace=@qltsbv/web exec -- eslint src/components/icons/icons-navigation.tsx; $es=$LASTEXITCODE; Write-Output "TC=$tc ES=$es"; if ($tc -ne 0 -or $es -ne 0) { exit 1 }`
  - Expected: `TC=0 ES=0`.

---

### Task 3: Bespoke Hardware & Domain Icons (16 Icons)

**Files:**
- Create: `apps/qltsbv-web/src/components/icons/icons-hardware.tsx`

**Interfaces:**
- Consumes: `MacIcon`, `MacIconProps`, `DEFAULT_ICON_STROKE_WIDTH` from `./icon-base`
- Produces (16 exported components accepting `MacIconProps`):
  - `Cpu`, `HardDrive`, `ServerStack`, `Network`, `Wrench`, `QrCode`, `FileSpreadsheet`, `MonitorSmartphone`, `Peripherals`, `MapPlan`, `Orbit` (Outline + Solid), `Move` (Outline + Solid), `LocateFixed`, `Keyboard`, `UserCheck`, `Bookmark` (Outline + Solid)

- [ ] **Step 1: Craft all 16 hardware/domain SVG components in `apps/qltsbv-web/src/components/icons/icons-hardware.tsx`**
  - Keep every glyph on the exact same `24×24` soft-geometric Instagram × Apple grammar (`rx` rounded corners, clean `1.85px` strokes).
  - Ensure `HardDrive` is unmistakably a recessed storage drive (distinct from `ItHardware` and `ServerStack`), `ServerStack` is a stacked 2-bay rack server with dual LED dots, `Peripherals` depicts a sleek wireless mouse + keyboard/USB peripheral pair, and `Bookmark`, `Orbit`, `Move` implement crisp `filled` Solid/bold states.

- [ ] **Step 2: Verify Task 3 compiles & lints cleanly**
  - Run: `npm.cmd --workspace=@qltsbv/web run typecheck; $tc=$LASTEXITCODE; npm.cmd --workspace=@qltsbv/web exec -- eslint src/components/icons/icons-hardware.tsx; $es=$LASTEXITCODE; Write-Output "TC=$tc ES=$es"; if ($tc -ne 0 -or $es -ne 0) { exit 1 }`
  - Expected: `TC=0 ES=0`.

---

### Task 4: Bespoke Action & Status Icons + Barrel Switchover (`qltsbv-icons.tsx`)

**Files:**
- Create: `apps/qltsbv-web/src/components/icons/icons-actions.tsx`
- Create: `apps/qltsbv-web/src/components/icons/icons-status.tsx`
- Modify: `apps/qltsbv-web/src/components/icons/qltsbv-icons.tsx` (rewrite as barrel re-exporting all 81 bespoke icons + helpers, removing `lucide-react`)

**Interfaces:**
- Consumes: `MacIcon`, `MacIconProps`, `DEFAULT_ICON_STROKE_WIDTH`, `LogoQltsbv`, `MacIconTile`, `IconChimNen` from `./icon-base`; exports from `./icons-navigation` and `./icons-hardware`
- Produces:
  - `icons-actions.tsx` (38 icons): `ArrowLeft`, `ArrowRight`, `ArrowDownUp`, `ArrowLeftRight`, `ChevronRight`, `ChevronsLeft`, `ChevronsRight`, `ChevronsDownUp`, `ChevronsUpDown`, `Menu`, `PanelLeftClose`, `PanelLeftOpen`, `MoreHorizontal`, `SlidersHorizontal` (Outline+Solid), `Filter` (Outline+Solid), `Search` (Outline+Solid), `Plus`, `Minus`, `X`, `Check`, `Eye` (Outline+Solid), `EyeOff`, `Edit`, `Trash2`, `Save`, `Copy`, `Printer`, `Download`, `Upload`, `RefreshCw`, `LogOut`, `Lock` (Outline+Solid), `Unlock`, `Bell` (Outline+Solid), `Sun` (Outline+Solid), `Moon` (Outline+Solid), `Play` (Outline+Solid), `Pause` (Outline+Solid)
  - `icons-status.tsx` (7 icons): `AlertTriangle`, `CheckCircle2`, `XCircle`, `InfoCircle`, `ShieldAlert`, `Inbox`, `Loader2`
  - `qltsbv-icons.tsx`: re-exports every single legacy symbol (75 icons + `MacIconProps`, `LogoQltsbv`, `MacIconTile`, `IconChimNen`) PLUS the 6 new symbols (`ItHardware`, `CategoryStack`, `Cube3D`, `BarChartStats`, `Peripherals`, `ServerStack`).

- [ ] **Step 1: Craft `apps/qltsbv-web/src/components/icons/icons-actions.tsx`**
  - Implement all 38 action/chrome icons on the `24×24` Instagram × Apple soft-geometric grid.
  - Implement true `evenodd` Solid / optical-bold `filled` variants for `Search`, `Filter`, `SlidersHorizontal`, `Eye`, `Lock`, `Bell`, `Sun`, `Moon`, `Play`, `Pause`.

- [ ] **Step 2: Craft `apps/qltsbv-web/src/components/icons/icons-status.tsx`**
  - Implement all 7 status icons (`AlertTriangle`, `CheckCircle2`, `XCircle`, `InfoCircle`, `ShieldAlert`, `Inbox`, `Loader2`) with matching rounded geometry; ensure `Loader2` works cleanly with Tailwind `animate-spin`.

- [ ] **Step 3: Rewrite `apps/qltsbv-web/src/components/icons/qltsbv-icons.tsx` as clean barrel**
  - Export everything from `./icon-base`, `./icons-navigation`, `./icons-hardware`, `./icons-actions`, `./icons-status` with zero `lucide-react` imports.

- [ ] **Step 4: Run full typecheck, eslint & static SVG hygiene audit**
  - Run:
    ```powershell
    npm.cmd --workspace=@qltsbv/web run typecheck; $tc=$LASTEXITCODE
    npm.cmd --workspace=@qltsbv/web exec -- eslint src/components/icons/
    $es=$LASTEXITCODE
    $bad = Get-ChildItem "apps/qltsbv-web/src/components/icons" -Filter *.tsx | Select-String -Pattern 'lucide-react|<mask|fill="#fff|fill="white|#0e6b45|#30c27d'
    Write-Output "TC=$tc ES=$es BAD=$($bad.Count)"
    if ($tc -ne 0 -or $es -ne 0 -or $bad.Count -gt 0) { exit 1 }
    ```
  - Expected: `TC=0 ES=0 BAD=0`.

---

### Task 5: Wire Shared Interactive Components (`MacSegmentedControl`, `MacSearchInput`, `KhungUngDung`)

**Files:**
- Modify: `apps/qltsbv-web/src/components/ui/segmented-control.tsx:6-138`
- Modify: `apps/qltsbv-web/src/components/ui/mac-search-input.tsx:25-118`
- Modify: `apps/qltsbv-web/src/components/layout/khung-ung-dung.tsx:22-146,730-795,1075-1095,1285-1315`

**Interfaces:**
- Consumes: `ItHardware`, `CategoryStack`, `Search`, `Sun`, `Moon` and `filled`/`pop` props from `@/components/icons/qltsbv-icons`
- Produces:
  - `MucSegmented<T>.icon?: ReactNode | ((active: boolean) => ReactNode)` in `segmented-control.tsx`

- [ ] **Step 1: Extend `MacSegmentedControl` in `segmented-control.tsx`**
  - Update `MucSegmented<T>` `icon` field type to `ReactNode | ((active: boolean) => ReactNode)`.
  - Inside `danhSach.map`, render `{typeof item.icon === 'function' ? item.icon(dangChon) : item.icon}` (preserves existing `ReactNode` callers without change).

- [ ] **Step 2: Wire `Search` active state in `mac-search-input.tsx`**
  - Extract `onFocus`, `onBlur` from props (so caller handlers are never dropped!), manage `const [dangFocus, setDangFocus] = React.useState(false)`, invoke `onFocus?.(e)` / `onBlur?.(e)` inside wrapped handlers.
  - Pass `filled={dangFocus || Boolean(value)}` and subtle color transition (`dangFocus || Boolean(value) ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'`) to `<Search />`.

- [ ] **Step 3: Wire Sidebar, Command Palette & Top Bar in `khung-ung-dung.tsx`**
  - Replace `HardDrive` → `ItHardware` for `/thiet-bi-cntt` and `Boxes` → `CategoryStack` for `/nhom-tai-san` in `NHOM_MENU` (and update imports).
  - Update `MucMenu.icon` type cleanly (`ComponentType<MacIconProps>`).
  - In `noiDungSidebar`, render `<Icon filled={active} className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />` on active/unlocked `<Link>` items and `h-[17px] w-[17px]` (Outline) on locked items (keeping `<Lock />` Outline).
  - In Command Palette (`Ctrl+K`), pass `filled={dangChon}` to the command row's `<Icon />`.
  - On Top Bar theme toggle `Sun`/`Moon`, pass `pop={false}` so existing Tailwind `scale-75 dark:scale-100` cross-fade never collides.

- [ ] **Step 4: Verify Task 5 compiles & lints cleanly**
  - Run: `npm.cmd --workspace=@qltsbv/web run typecheck; $tc=$LASTEXITCODE; npm.cmd --workspace=@qltsbv/web exec -- eslint src/components/ui/segmented-control.tsx src/components/ui/mac-search-input.tsx src/components/layout/khung-ung-dung.tsx; $es=$LASTEXITCODE; Write-Output "TC=$tc ES=$es"; if ($tc -ne 0 -or $es -ne 0) { exit 1 }`
  - Expected: `TC=0 ES=0`.

---

### Task 6: De-duplicate Every Page & Wire Active `filled` States Across App & 3D Views

**Files:**
- Modify: `apps/qltsbv-web/src/app/(protected)/tong-quan/page.tsx` (`Cube3D`, `FolderTree`, `BarChartStats` via render-prop)
- Modify: `apps/qltsbv-web/src/app/(protected)/khoa-phong/page.tsx` (`Cube3D`, `FolderTree`, `Table2` via render-prop)
- Modify: `apps/qltsbv-web/src/app/(protected)/vi-tri/page.tsx` (`Layers`, `Table2` via render-prop; 4× `Xem 3D` `Boxes` → `Cube3D`)
- Modify: `apps/qltsbv-web/src/app/(protected)/tai-san/page.tsx` (table `Nhóm` column `Boxes` → `CategoryStack`)
- Modify: `apps/qltsbv-web/src/app/(protected)/nhom-tai-san/page.tsx` (`MAY_CHU` → `ServerStack`; `EmptyState` `Layers` → `CategoryStack`)
- Modify: `apps/qltsbv-web/src/app/(protected)/thiet-bi-cntt/page.tsx` (`EmptyState` `HardDrive` → `ItHardware`)
- Modify: `apps/qltsbv-web/src/app/(protected)/ho-so/page.tsx` (`ICON_NHOM_QUYEN.thiet_bi_cntt` `HardDrive` → `ItHardware`)
- Modify: `apps/qltsbv-web/src/app/(protected)/may-tinh/[id]/page.tsx` (`Vị trí 3D` `Boxes` → `Cube3D`; `ngoai-vi` watermark `Boxes` → `Peripherals`)
- Modify: `apps/qltsbv-web/src/app/(protected)/may-tinh/page.tsx` (wire `Filter`, `Bookmark`, controlled `moTuyBienHienThi` + `SlidersHorizontal`, `Table2`/`LayoutGrid`)
- Modify: `apps/qltsbv-web/src/components/so-do/so-do-cay-benh-vien.tsx` (`Rows3`/`Columns3` via render-prop; `Xem 3D` `Boxes` → `Cube3D`)
- Modify: `apps/qltsbv-web/src/components/so-do/mo-hinh-toa-nha-3d.tsx` (`Cube3D`, `Layers`, `Eye`, `Orbit`, `Move` `filled` states; replace 360° inline `<svg>`s with `<Play filled />` / `<Pause filled />`)

**Interfaces:**
- Consumes: `Cube3D`, `BarChartStats`, `CategoryStack`, `ItHardware`, `Peripherals`, `ServerStack`, `Play`, `Pause`, `filled` props from `@/components/icons/qltsbv-icons`; `MucSegmented<T>.icon` function support from `segmented-control.tsx`

- [ ] **Step 1: Update overview & directory pages (`tong-quan`, `khoa-phong`, `vi-tri`, `tai-san`, `nhom-tai-san`, `thiet-bi-cntt`, `ho-so`)**
  - Apply every exact icon replacement and render-prop `filled={active}` mapping listed in Spec Section 5.2 & 6.2.

- [ ] **Step 2: Update `/may-tinh`, `/may-tinh/[id]`, `so-do-cay-benh-vien.tsx` & `mo-hinh-toa-nha-3d.tsx`**
  - On `/may-tinh/page.tsx`: add `const [moTuyBienHienThi, setMoTuyBienHienThi] = useState(false)` for the "Hiển thị" `<Popover.Root open={moTuyBienHienThi} onOpenChange={setMoTuyBienHienThi} modal={false}>`, bind `filled` on `Filter`, `Bookmark`, `SlidersHorizontal`, `Table2`, `LayoutGrid` per Spec Section 6.2 #5.
  - On `/may-tinh/[id]/page.tsx`: replace `Boxes` with `Cube3D` (link `Vị trí 3D`) and `Peripherals` (`ngoai-vi` `IconChimNen`).
  - On `so-do-cay-benh-vien.tsx`: wire `Rows3`/`Columns3` render-props on `MacSegmentedControl` and replace `Boxes` → `Cube3D` on `Xem 3D`.
  - On `mo-hinh-toa-nha-3d.tsx`: swap `Boxes` → `Cube3D` on `Tổng thể`, pass `filled` to `Cube3D`, `Layers`, `Eye`, `Orbit`, `Move`, and replace the 2 raw `<svg>` tags in the 360° orbit button with `<Play filled className="h-3 w-3" />` / `<Pause filled className="h-3 w-3" />`.

- [ ] **Step 3: Run full typecheck, eslint & zero-duplication audit**
  - Run:
    ```powershell
    npm.cmd --workspace=@qltsbv/web run typecheck; $tc=$LASTEXITCODE
    npm.cmd --workspace=@qltsbv/web exec -- eslint "src/app/(protected)/tong-quan/page.tsx" "src/app/(protected)/khoa-phong/page.tsx" "src/app/(protected)/vi-tri/page.tsx" "src/app/(protected)/tai-san/page.tsx" "src/app/(protected)/nhom-tai-san/page.tsx" "src/app/(protected)/thiet-bi-cntt/page.tsx" "src/app/(protected)/ho-so/page.tsx" "src/app/(protected)/may-tinh/page.tsx" "src/app/(protected)/may-tinh/[id]/page.tsx" src/components/so-do/so-do-cay-benh-vien.tsx src/components/so-do/mo-hinh-toa-nha-3d.tsx
    $es=$LASTEXITCODE
    Write-Output "TC=$tc ES=$es"
    if ($tc -ne 0 -or $es -ne 0) { exit 1 }
    ```
  - Also run grep verifying zero remaining `Boxes` in `tong-quan`, `khoa-phong`, `vi-tri`, `mo-hinh-toa-nha-3d`, `so-do-cay-benh-vien`, `may-tinh/[id]`, `khung-ung-dung` (`/nhom-tai-san`), and zero `HardDrive` in `khung-ung-dung`, `thiet-bi-cntt`, `nhom-tai-san`, `ho-so`.
  - Expected: `TC=0 ES=0` and 0 duplicate violations.

---

### Task 7: Live Browser Visual, Interactive, Theme, Responsive & Reduced-Motion Verification

**Files:**
- Verify only (read-only browser inspection via Chrome DevTools MCP on `http://localhost:3001`, closing test tab afterward).

- [ ] **Step 1: Verify Light Mode & Dark Mode across core screens (`1440×900`)**
  - Open dedicated test tab on `http://localhost:3001/tong-quan`.
  - Inspect screenshots of:
    1. `/tong-quan` (Mô hình 3D): verify all 12 Sidebar icons are distinct, `Tổng quan` is Solid while inactive items are Outline, `Mô hình 3D` segmented icon & `Tổng thể`/`Xoay`/`Nhãn` 3D pills are crisp Solid.
    2. `/tong-quan?cheDo=thong-ke`: verify `Thống kê` uses distinct `BarChartStats` Solid icon and KPI `IconChimNen` watermarks respect `strokeWidth={1.15}` cleanly.
    3. `/tai-san`, `/nhom-tai-san`, `/thiet-bi-cntt`, `/vi-tri`, `/may-tinh`, `/ho-so`: verify `Tài sản` (`Boxes`), `Nhóm tài sản` (`CategoryStack`), `Thiết bị CNTT` (`ItHardware`), `Máy chủ` (`ServerStack`), `Xem 3D` (`Cube3D`), `MacSearchInput` bold focus, `/may-tinh` `Filter`/`Bookmark`/`Hiển thị` toggles, and `Ctrl+K` Command Palette active solid icons in BOTH Light & Dark Mode.
  - Confirm 0 layout shift when switching Sidebar/Segmented tabs, 0 white-box cutout defects on Dark Mode or green `#0E6B45` pills, and 0 new console errors.

- [ ] **Step 2: Verify Responsive Viewports (`320`, `375`, `768`, `1024`, `1440`), Keyboard Focus & `prefers-reduced-motion: reduce`**
  - Verify `scrollWidth - innerWidth <= 0` at `320`, `375`, `768`, `1024`, `1440`.
  - Verify `emulate({ prefersReducedMotion: 'reduce' })` disables `.mac-icon-pop` animation.
  - Close dedicated test tab cleanly before reporting.
