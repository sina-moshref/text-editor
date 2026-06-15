import { useRef, useState, useEffect } from "react";
import {
  Box,
  Stack,
  IconButton,
  Tooltip,
  Button,
  Paper,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputBase,
} from "@mui/material";

import {
  A1Icon,
  A2Icon,
  A3Icon,
  AaIcon,
  ArrowDownIocn,
  BoldIcon,
  BulletListIcon,
  CheckedListIcon,
  IndentIcon,
  ItalicIcon,
  JustifyCenterIcon,
  JustifyFullyIcon,
  JustifyLeftIcon,
  JustifyRightIcon,
  LineSpacingIcon,
  LinethroughIcon,
  LtrIcon,
  OrderedListIcon,
  OutdentIcon,
  PalleteIcon,
  PowerIcon,
  PowerIcon2,
  Redoicon,
  RtlIcon,
  TtIcon,
  UnderlineIcon,
  Undoicon,
  UndoStyleIcon,
  WordspacingIcon,
} from "../icons/use-icon";
import { neutral, text } from "../theme/colors";
import styled from "@emotion/styled";

const defaultContent = `
<div>
  <ol>
    <li>ارائه گزارش تحولات جهانی رمزارزها</li>
  </ol>
  <ul>
    <li>مرور وضعیت استفاده از بیت‌کوین و سایر رمزارزها در نظام‌های مالی بین‌المللی</li>
    <li>بررسی پروژه‌های بانک‌های مرکزی (CBDC) و روند پذیرش رمزارز ملی در کشورها</li>
  </ul>
  <p>این بخش برای نوشتن و قالب‌بندی دستورکار جلسه استفاده می‌شود.</p>
`;

const Divider = styled(Box)(() => ({
  borderLeft: `1.5px solid ${neutral[300]}`,
  margin: "0 5px",

  height: "25px",
}));

const StyledStack = styled(Stack)(() => ({
  flexDirection: "row-reverse",
  alignItems: "center",
  gap: "10px",
}));

const StyledIconButton = styled(IconButton)(() => ({
  padding: 6,
  minWidth: 36,
  minHeight: 36,
  "& svg": { color: "#374151", width: 20, height: 20 },
  "&.active": {
    backgroundColor: "#EEF2FF",
  },
  "&:hover": {
    backgroundColor: "#F3F4F6",
  },
}));

export default function TextEditorRTL({
  initialHtml = defaultContent,
  fontFamily = `Vazirmatn, IRANSans, "Segoe UI", Roboto, "Helvetica Neue", Arial`,
  disabled = false,
  onChange = () => {},
}) {
  const editorRef = useRef(null);
  const lastAppliedHtmlRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const [fontSize, setFontSize] = useState("16");
  const [font, setFont] = useState(fontFamily);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;

    // Avoid resetting cursor/selection on every keystroke:
    // only apply when initialHtml truly changes, and not while user is typing.
    if (lastAppliedHtmlRef.current === initialHtml) return;
    const isFocused =
      typeof document !== "undefined" && document.activeElement === el;
    if (isFocused) return;

    el.innerHTML = initialHtml || "";
    lastAppliedHtmlRef.current = initialHtml;
  }, [initialHtml]);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;

    const handleInput = () => {
      const html = el.innerHTML;
      const text = el.innerText;
      console.log("innerText:", text);
      console.log("innerHTML:", html);
      onChangeRef.current?.(text, html);
    };

    el.addEventListener("input", handleInput);

    return () => {
      el.removeEventListener("input", handleInput);
    };
  }, []);

  const exec = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const setLineSpacing = (spacing) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const blockElement = findBlockElement(selection.anchorNode);

    if (blockElement) {
      blockElement.style.lineHeight = spacing;
    } else {
      editorRef.current.style.lineHeight = spacing;
    }

    editorRef.current?.focus();
  };

  const handleTransform = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const selectedText = sel.toString();
    if (!selectedText) return;

    const isUpper = selectedText === selectedText.toUpperCase();
    const transformed = isUpper
      ? selectedText.toLowerCase()
      : selectedText.toUpperCase();

    const span = document.createElement("span");
    span.textContent = transformed;
    range.deleteContents();
    range.insertNode(span);
  };

  const applyTextDirection = (direction) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      editorRef.current.style.direction = direction;
      editorRef.current.style.textAlign =
        direction === "rtl" ? "right" : "left";
      return;
    }

    const range = selection.getRangeAt(0);

    let existingDirElement = null;
    let currentNode = selection.anchorNode;

    while (currentNode && currentNode !== editorRef.current) {
      if (currentNode.nodeType === 1) {
        const dir =
          currentNode.style?.direction || currentNode.getAttribute("dir");
        if (dir === direction) {
          existingDirElement = currentNode;
          break;
        }
      }
      currentNode = currentNode.parentNode;
    }

    if (existingDirElement) {
      const parent = existingDirElement.parentNode;
      while (existingDirElement.firstChild) {
        parent.insertBefore(existingDirElement.firstChild, existingDirElement);
      }
      parent.removeChild(existingDirElement);
    } else {
      if (selection.toString().trim()) {
        const selectedContent = range.extractContents();
        const span = document.createElement("span");
        span.style.direction = direction;
        span.style.unicodeBidi = "embed";
        span.style.display = "inline-block";
        span.appendChild(selectedContent);
        range.insertNode(span);

        const newRange = document.createRange();
        newRange.selectNodeContents(span);
        selection.removeAllRanges();
        selection.addRange(newRange);
      } else {
        const blockElement = findBlockElement(selection.anchorNode);
        if (blockElement) {
          blockElement.style.direction = direction;
          blockElement.style.textAlign = direction === "rtl" ? "right" : "left";
        }
      }
    }

    editorRef.current?.focus();
  };

  const findBlockElement = (node) => {
    const blockElements = [
      "P",
      "DIV",
      "H1",
      "H2",
      "H3",
      "H4",
      "H5",
      "H6",
      "LI",
      "BLOCKQUOTE",
    ];
    while (node && node !== editorRef.current) {
      if (node.nodeType === 1 && blockElements.includes(node.tagName)) {
        return node;
      }
      node = node.parentNode;
    }
    return editorRef.current;
  };

  const setTextTransform = (e) => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const selectedText = sel.toString();
    if (!selectedText) return;

    // eslint-disable-next-line no-useless-assignment
    let transformed = selectedText;
    switch (e.target.value) {
      case "uppercase":
        transformed = selectedText.toUpperCase();
        break;
      case "lowercase":
        transformed = selectedText.toLowerCase();
        break;
      case "capitalize":
        transformed = selectedText.replace(/\b\w/g, (c) => c.toUpperCase());
        break;
      default:
        transformed = selectedText; // normal
    }

    const span = document.createElement("span");
    span.textContent = transformed;
    range.deleteContents();
    range.insertNode(span);
  };

  const handleFontSizeChange = (size) => {
    if (size < 12 || size > 28) return;
    setFontSize(size);

    // Save current selection
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;

    const range = sel.getRangeAt(0);

    // Focus editor first to ensure we're working with the right context
    editorRef.current?.focus();

    // Restore selection after focus
    sel.removeAllRanges();
    sel.addRange(range);

    if (range.collapsed) {
      // For cursor position (no text selected)
      exec("fontSize", 7); // Use a generic font size command first

      // Then find and update the font size specifically
      setTimeout(() => {
        const newSel = window.getSelection();
        if (newSel.rangeCount > 0) {
          const newRange = newSel.getRangeAt(0);
          const span = document.createElement("span");
          span.style.fontSize = `${size}px`;

          // Insert zero-width space to have something to style
          const textNode = document.createTextNode("\u200B");
          span.appendChild(textNode);

          newRange.insertNode(span);

          // Move cursor after the span
          newRange.setStartAfter(span);
          newRange.setEndAfter(span);
          newSel.removeAllRanges();
          newSel.addRange(newRange);
        }
      }, 10);
    } else {
      // For selected text - use a more reliable approach
      const selectedText = range.toString();
      if (selectedText.trim() === "") return;

      // Create span with the desired font size
      const span = document.createElement("span");
      span.style.fontSize = `${size}px`;
      span.textContent = selectedText;

      // Replace selected content
      range.deleteContents();
      range.insertNode(span);

      // Select the newly inserted span
      const newRange = document.createRange();
      newRange.selectNodeContents(span);
      sel.removeAllRanges();
      sel.addRange(newRange);
    }

    editorRef.current?.focus();
  };

  const changeFontSizeBy = (val) => {
    const newSize = Math.max(12, Math.min(28, +fontSize + val));
    handleFontSizeChange(newSize);
  };

  const letterSpacing = (size) => {
    {
      const spacing = size;
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      const selectedText = sel.toString();

      if (!selectedText) return;

      const span = document.createElement("span");
      span.style.letterSpacing = `${spacing}px`;
      span.textContent = selectedText;
      range.deleteContents();
      range.insertNode(span);
      editorRef.current?.focus();
    }
  };

  const setWordSpacing = (spacing) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);

    if (selection.toString().trim()) {
      const selectedContent = range.extractContents();
      const span = document.createElement("span");
      span.style.wordSpacing = `${spacing}px`;
      span.appendChild(selectedContent);
      range.insertNode(span);

      const newRange = document.createRange();
      newRange.selectNodeContents(span);
      selection.removeAllRanges();
      selection.addRange(newRange);
    } else {
      const blockElement = findBlockElement(selection.anchorNode);
      if (blockElement) {
        blockElement.style.wordSpacing = `${spacing}px`;
      } else {
        editorRef.current.style.wordSpacing = `${spacing}px`;
      }
    }

    editorRef.current?.focus();
  };

  return (
    <Box
      sx={{
        width: "100%",
        direction: "rtl",
        fontFamily: font,
      }}
    >
      <Paper
        elevation={1}
        sx={{
          borderRadius: 2,
          p: 1,
          border: "1px solid #E5E7EB",
        }}
      >
        {/* Toolbar */}
        <Box
          p={"15px"}
          sx={{
            p: "15px",
            background: "#fff",
            borderRadius: "15px",
            opacity: disabled ? 0.5 : 1,
            pointerEvents: disabled ? "none" : "auto",
          }}
        >
          <Stack
            direction="row"
            sx={{
              flexWrap: "wrap",
              alignItems: "center",
            }}
            gap={"20px"}
            mt="10px"
          >
            <StyledStack>
              <Tooltip title="واگرد">
                <StyledIconButton onClick={() => exec("undo")}>
                  <Redoicon />
                </StyledIconButton>
              </Tooltip>
              <Tooltip title="انجام مجدد">
                <StyledIconButton onClick={() => exec("redo")}>
                  <Undoicon />
                </StyledIconButton>
              </Tooltip>
            </StyledStack>

            <Divider />

            <StyledStack>
              <FormControl size="small">
                <Select
                  value={font}
                  sx={{
                    fontSize: 13,
                    p: "7px 10px",
                    ml: "4px",
                    background: neutral[200],
                    borderRadius: "10px",
                    "& .MuiInputBase-input": {
                      background: "unset",
                    },
                  }}
                  input={<InputBase />}
                  onChange={(e) => setFont(e.target.value)}
                  MenuProps={{
                    PaperProps: { sx: { direction: "rtl" } },
                    disableScrollLock: true,
                  }}
                  inputProps={{ "aria-label": "Without label" }}
                >
                  <MenuItem value={fontFamily}>فونت وزیر</MenuItem>
                  <MenuItem value={`"IRANSansX", ${fontFamily}`}>آریا</MenuItem>
                  <MenuItem value={`"Segoe UI", ${fontFamily}`}>راوی</MenuItem>
                </Select>
              </FormControl>

              <Stack
                direction={"row-reverse"}
                sx={{
                  border: `0.5px solid ${neutral[300]}`,
                  padding: "5px",
                  borderRadius: "10px",
                }}
              >
                <Button
                  onClick={() => changeFontSizeBy(+2)}
                  sx={{
                    background: neutral[200],
                    color: text[300],
                    width: "25px !important",
                    minWidth: "unset",
                    padding: "5px !important",
                    borderRadius: "5px",
                    height: "25px",
                    fontSize: "12px",
                    "&:hover": {
                      background: [neutral[300]],
                    },
                  }}
                >
                  A+
                </Button>

                <FormControl size="small" sx={{ minWidth: 80 }}>
                  <Select
                    labelId="font-size-label"
                    value={fontSize}
                    label="اندازه"
                    onChange={(e) => handleFontSizeChange(e.target.value)}
                    sx={{
                      fontSize: 13,
                      width: "62px",
                    }}
                    input={<InputBase sx={{ width: "32px" }} />}
                    MenuProps={{
                      PaperProps: {
                        sx: { direction: "rtl", width: "32px" },
                      },
                      disableScrollLock: true,
                    }}
                  >
                    <MenuItem value={"12"}>۱۲ px</MenuItem>
                    <MenuItem value={"14"}>۱۴ px</MenuItem>
                    <MenuItem value={"16"}>۱۶ px</MenuItem>
                    <MenuItem value={"18"}>۱۸ px</MenuItem>
                    <MenuItem value={"20"}>۲۰ px</MenuItem>
                    <MenuItem value={"22"}>۲۲ px</MenuItem>
                    <MenuItem value={"24"}>۲۴ px</MenuItem>
                    <MenuItem value={"26"}>۲۶ px</MenuItem>
                    <MenuItem value={"28"}>۲۸ px</MenuItem>
                  </Select>
                </FormControl>

                <Button
                  onClick={() => changeFontSizeBy(-2)}
                  sx={{
                    background: neutral[200],
                    color: text[300],
                    width: "25px !important",
                    minWidth: "unset",
                    padding: "5px !important",
                    borderRadius: "5px",
                    height: "25px",
                    fontSize: "12px",
                    "&:hover": {
                      background: [neutral[300]],
                    },
                  }}
                >
                  A-
                </Button>
              </Stack>

              <Tooltip title="بالا نویس">
                <StyledIconButton onClick={() => exec("superscript")}>
                  <PowerIcon />
                </StyledIconButton>
              </Tooltip>

              <Tooltip title="پایین نویس">
                <StyledIconButton onClick={() => exec("subscript")}>
                  <PowerIcon2 />
                </StyledIconButton>
              </Tooltip>
            </StyledStack>
            <Divider />

            <StyledStack>
              <Tooltip title="ضخیم">
                <StyledIconButton onClick={() => exec("bold")}>
                  <BoldIcon />
                </StyledIconButton>
              </Tooltip>
              <Tooltip title="ایتالیک">
                <StyledIconButton onClick={() => exec("italic")}>
                  <ItalicIcon />
                </StyledIconButton>
              </Tooltip>
              <Tooltip title="زیرخط">
                <StyledIconButton onClick={() => exec("underline")}>
                  <UnderlineIcon />
                </StyledIconButton>
              </Tooltip>
              <Tooltip title="خط خورده">
                <StyledIconButton onClick={() => exec("strikeThrough")}>
                  <LinethroughIcon />
                </StyledIconButton>
              </Tooltip>
            </StyledStack>
            <Divider />

            <StyledStack>
              <Tooltip title="رنگ متن">
                <IconButton
                  component="label"
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: "10px",
                    p: "3px",
                    background: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    "&:hover": {
                      backgroundColor: neutral[200],
                    },
                    position: "relative",
                    overflow: "hidden",
                    cursor: "pointer",
                    flexShrink: 0, // ← prevents it from squishing
                    userSelect: "none", // ← prevents selection flash
                  }}
                >
                  <Stack
                    direction={"row"}
                    alignItems={"center"}
                    sx={{ pointerEvents: "none" }}
                  >
                    <Typography ml={"5px"}>
                      <ArrowDownIocn />
                    </Typography>
                    <Stack alignitems={"center"} justifycontent={"center"}>
                      <Typography sx={{ height: "16px", lineHeight: "16px" }}>
                        A
                      </Typography>

                      <Box
                        sx={{
                          mt: "3px",
                          width: 17,
                          height: 4,
                          borderRadius: "3px",
                          background: "#000",
                        }}
                      />
                      <input
                        type="color"
                        style={{
                          position: "absolute",
                          background: "#fff",
                          opacity: 0,
                          width: "100%",
                          height: "100%",
                          cursor: "pointer",
                          top: 0,
                          left: 0,
                        }}
                        onChange={(e) => {
                          const color = e.target.value;
                          exec("foreColor", color);
                          e.target.previousSibling.style.backgroundColor =
                            color;
                        }}
                      />
                    </Stack>
                  </Stack>
                </IconButton>
              </Tooltip>

              <Tooltip title="رنگ پس‌زمینه">
                <IconButton
                  component="label"
                  sx={{
                    ml: "5px",
                    width: 32,
                    height: 32,
                    borderRadius: "10px",
                    p: "10px !important",
                    background: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    "&:hover": {
                      backgroundColor: neutral[200],
                    },
                    position: "relative",
                    overflow: "hidden",
                    cursor: "pointer",
                  }}
                >
                  <Stack direction={"row"} alignItems={"center"}>
                    <Typography ml={"5px"}>
                      <ArrowDownIocn />
                    </Typography>

                    <Stack alignItems={"center"} justifyContent={"center"}>
                      <PalleteIcon />
                      <Box
                        sx={{
                          mt: "3px",
                          width: 17,
                          height: 4,
                          borderRadius: "3px",
                          border: "1px solid #999",
                          background: "#fff",
                        }}
                      />

                      <input
                        type="color"
                        style={{
                          position: "absolute",
                          opacity: 0,
                          background: "#fff",
                          width: "100%",
                          height: "100%",
                          cursor: "pointer",
                        }}
                        onChange={(e) => {
                          const color = e.target.value;
                          exec("hiliteColor", color);
                          e.target.previousSibling.style.background = color; // update preview dot
                        }}
                      />
                    </Stack>
                  </Stack>
                </IconButton>
              </Tooltip>
            </StyledStack>

            <Divider />

            <StyledStack sx={{ borderRadius: "5px" }}>
              <Tooltip title="تغییرحالت متن" sx={{ borderRadius: "5px" }}>
                <FormControl size="small">
                  <Select
                    IconComponent={""}
                    defaultValue="normal"
                    sx={{
                      fontSize: 13,
                      "& .MuiSelect-select": {
                        pb: 0,
                        pr: "0 !important",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      },
                      "&:hover": {
                        backgroundColor: "#F3F4F6",
                      },
                    }}
                    renderValue={() => (
                      <Box>
                        <StyledIconButton>
                          <AaIcon />
                        </StyledIconButton>
                      </Box>
                    )}
                    input={<InputBase />}
                    onChange={(e) => setTextTransform(e.target.value)}
                    MenuProps={{
                      PaperProps: { sx: { direction: "rtl" } },
                      disableScrollLock: true,
                    }}
                  >
                    <MenuItem value="normal">عادی</MenuItem>
                    <MenuItem value="uppercase">حروف بزرگ</MenuItem>
                    <MenuItem value="lowercase">حروف کوچک</MenuItem>
                    <MenuItem value="capitalize">حروف اول بزرگ</MenuItem>
                  </Select>
                </FormControl>
              </Tooltip>

              <Tooltip title="تغییر حالت حروف ">
                <StyledIconButton onClick={handleTransform}>
                  <TtIcon />
                </StyledIconButton>
              </Tooltip>
            </StyledStack>

            <StyledStack>
              <Tooltip title="چک‌ لیست">
                <StyledIconButton
                  onClick={() => {
                    const checkedListHTML = `
        <ul style="list-style:none; padding:0;margin:0">
          <li style="display:flex; align-items:center; gap:6px;">
            <input type="checkbox" style="accent-color:#1976d2;" />
            <span>آیتم </span>
          </li>
        </ul>
      `;
                    exec("insertHTML", checkedListHTML);
                  }}
                >
                  <CheckedListIcon />
                </StyledIconButton>
              </Tooltip>

              <Tooltip title="لیست شماره‌ای">
                <StyledIconButton onClick={() => exec("insertOrderedList")}>
                  <OrderedListIcon />
                </StyledIconButton>
              </Tooltip>

              <Tooltip title="لیست گلوله‌ای">
                <StyledIconButton onClick={() => exec("insertUnorderedList")}>
                  <BulletListIcon />
                </StyledIconButton>
              </Tooltip>
            </StyledStack>

            <Divider />

            <StyledStack>
              <Tooltip title="میانه چین">
                <StyledIconButton onClick={() => exec("justifyFull")}>
                  <JustifyFullyIcon />
                </StyledIconButton>
              </Tooltip>

              <Tooltip title="راست‌چین">
                <StyledIconButton onClick={() => exec("justifyRight")}>
                  <JustifyRightIcon />
                </StyledIconButton>
              </Tooltip>

              <Tooltip title="وسط‌چین">
                <StyledIconButton onClick={() => exec("justifyCenter")}>
                  <JustifyCenterIcon />
                </StyledIconButton>
              </Tooltip>

              <Tooltip title="چپ‌چین">
                <StyledIconButton onClick={() => exec("justifyLeft")}>
                  <JustifyLeftIcon />
                </StyledIconButton>
              </Tooltip>
            </StyledStack>

            <Divider />

            <StyledStack>
              <Tooltip title="راست به چپ (RTL)">
                <StyledIconButton onClick={() => applyTextDirection("rtl")}>
                  <RtlIcon />
                </StyledIconButton>
              </Tooltip>

              <Tooltip title="چپ به راست (LTR)">
                <StyledIconButton onClick={() => applyTextDirection("ltr")}>
                  <LtrIcon />
                </StyledIconButton>
              </Tooltip>
            </StyledStack>

            <Divider />

            <StyledStack>
              <Tooltip title="کاهش تورفتگی">
                <StyledIconButton onClick={() => exec("outdent")}>
                  <OutdentIcon />
                </StyledIconButton>
              </Tooltip>

              <Tooltip title="افزایش تورفتگی">
                <StyledIconButton onClick={() => exec("indent")}>
                  <IndentIcon />
                </StyledIconButton>
              </Tooltip>

              <Tooltip title="فاصله  کلمات">
                <FormControl size="small" sx={{ width: "35px" }}>
                  <Select
                    IconComponent={""}
                    defaultValue="5"
                    sx={{
                      fontSize: 13,
                      "& .MuiSelect-select": {
                        pb: 0,
                        pr: "0 !important",
                      },
                    }}
                    renderValue={() => (
                      <StyledIconButton>
                        <WordspacingIcon />
                      </StyledIconButton>
                    )}
                    input={<InputBase />}
                    onChange={(e) => setWordSpacing(e.target.value)}
                    MenuProps={{
                      PaperProps: { sx: { direction: "rtl" } },
                      disableScrollLock: true,
                    }}
                  >
                    <MenuItem value={0}>فاصله عادی</MenuItem>
                    <MenuItem value={2}>کوچک</MenuItem>
                    <MenuItem value={5}>متوسط</MenuItem>
                    <MenuItem value={8}>بزرگ</MenuItem>
                    <MenuItem value={12}>خیلی بزرگ</MenuItem>
                    <MenuItem value={-1}>فشرده</MenuItem>
                  </Select>
                </FormControl>
              </Tooltip>

              <Tooltip title="فاصله خطوط">
                <FormControl size="small" sx={{ width: "35px" }}>
                  <Select
                    IconComponent={""}
                    defaultValue="1.5"
                    sx={{
                      fontSize: 13,
                      "& .MuiSelect-select": {
                        pb: 0,
                        pr: "0 !important",
                      },
                    }}
                    renderValue={() => (
                      <StyledIconButton>
                        <LineSpacingIcon />
                      </StyledIconButton>
                    )}
                    input={<InputBase />}
                    onChange={(e) => setLineSpacing(e.target.value)}
                    MenuProps={{
                      PaperProps: { sx: { direction: "rtl" } },
                      disableScrollLock: true,
                    }}
                  >
                    <MenuItem value="1">تک فاصله (۱)</MenuItem>
                    <MenuItem value="1.5">۱.۵ فاصله</MenuItem>
                    <MenuItem value="2">دو فاصله (۲)</MenuItem>
                  </Select>
                </FormControl>
              </Tooltip>
            </StyledStack>

            <Divider />

            <StyledStack>
              <Tooltip title="فاصله حروف کم">
                <StyledIconButton onClick={() => letterSpacing(1)}>
                  <A1Icon />
                </StyledIconButton>
              </Tooltip>

              <Tooltip title="فاصله حروف متوسط">
                <StyledIconButton onClick={() => letterSpacing(2)}>
                  <A2Icon />
                </StyledIconButton>
              </Tooltip>

              <Tooltip title="فاصله حروف زیاد">
                <StyledIconButton onClick={() => letterSpacing(3)}>
                  <A3Icon />
                </StyledIconButton>
              </Tooltip>
            </StyledStack>

            <Divider />

            <StyledStack>
              <Tooltip title="پاک کردن تغییرات">
                <StyledIconButton onClick={() => exec("removeFormat")}>
                  <UndoStyleIcon />
                </StyledIconButton>
              </Tooltip>
            </StyledStack>
          </Stack>
        </Box>

        <Box
          ref={editorRef}
          contentEditable={!disabled}
          suppressContentEditableWarning
          dir="rtl"
          spellCheck={false}
          sx={{
            mt: 2,
            p: 3,
            minHeight: 200,
            borderRadius: 1,
            background: "#fff",
            pointerEvents: disabled ? "none" : "auto",
            boxSizing: "border-box",
            outline: "none",
            fontFamily: font,
            color: "#111827",
            "&:focus": {
              boxShadow: "none",
            },
          }}
        />
      </Paper>
    </Box>
  );
}

// function getHtml(ref) {
//   if (!ref || !ref.current) return "";
//   return ref.current.innerHTML;
// }
