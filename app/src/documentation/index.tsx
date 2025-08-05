import React, { useEffect, useState } from "react";
import { IoIosArrowForward, IoIosArrowDown } from "react-icons/io";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "github-markdown-css";
import "./style.scss";

import dashboardContent from "./dashboard.md?raw";
import reportContent from "./reports.md?raw";
import farmContent from "./farm.md?raw";
import addFarmContent from "./addFarm.md?raw";
import polyhouseContent from "./polyhouse.md?raw";
import zoneContent from "./zonePage.md?raw";
import nurseryContent from "./nurseryPage.md?raw";
import sensorContent from "./sensorDetails.md?raw";
import componentContent from "./componentDetails.md?raw";
import addPolyhouseContent from "./addPolyhousePage.md?raw";
import reservoirContent from "./reservoir.md?raw";
import addReservoirContent from "./addReservoir.md?raw";
import { Images } from "@/utilities/imagesPath";
import { Collapse, Divider, Drawer, Layout } from "antd";
import { IoMenu } from "react-icons/io5";
import debounce from "lodash.debounce";
import { useCallback } from "react";

const { Panel } = Collapse;

const { Sider } = Layout;

const sections = [
  { id: "dashboard", title: "Dashboard", content: dashboardContent },
  {
    id: "farm",
    title: "Farm",
    subSections: [
      { id: "farmSection", title: "Farm Section", content: farmContent },
      { id: "addFarm", title: "Add Farm", content: addFarmContent },
    ],
  },
  {
    id: "polyhouse",
    title: "Polyhouse",
    subSections: [
      {
        id: "polyhouseSection",
        title: "Polyhouse Section",
        content: polyhouseContent,
      },
      {
        id: "addPolyhouse",
        title: "Add Polyhouse",
        content: addPolyhouseContent,
      },
      { id: "zone", title: "Zone", content: zoneContent },
      { id: "nursery", title: "Nursery", content: nurseryContent },
      { id: "sensor", title: "Sensor", content: sensorContent },
      { id: "component", title: "Component", content: componentContent },
    ],
  },
  {
    id: "reservoir",
    title: "Reservoir",
    subSections: [
      {
        id: "reservoirSection",
        title: "Reservoir Section",
        content: reservoirContent,
      },
      {
        id: "addReservoir",
        title: "Add Reservoir",
        content: addReservoirContent,
      },
    ],
  },
  { id: "reports", title: "Reports", content: reportContent },
];

const filteredIds = [
  "dashboard",
  "farmSection",
  "addFarm",
  "polyhouseSection",
  "addPolyhouse",
  "zone",
  "nursery",
  "sensor",
  "component",
  "reservoirSection",
  "addReservoir",
  "reports",
];

const imagesMap: Record<string, string> = {};

const images = import.meta.glob("/src/documentation/**/*.{png,jpg,jpeg,svg}", {
  eager: true,
  import: "default",
});

Object.keys(images).forEach((path) => {
  const normalizedKey = path.replace("/src/documentation", ".");
  imagesMap[normalizedKey] = images[path] as string;
});

const MarkdownPage: React.FC = () => {
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<any>([]);
  const [visible, setVisible] = useState(false);

  const toggleSection = (id: string) => {
    setExpandedSections((prev) =>
      prev.includes(id)
        ? prev.filter((sectionId) => sectionId !== id)
        : [...prev, id]
    );
  };

  const refs = sections.reduce((acc, section) => {
    if (section.subSections) {
      section.subSections.forEach((subSection) => {
        acc[subSection.id] = React.createRef<HTMLDivElement>();
      });
    } else {
      acc[section.id] = React.createRef<HTMLDivElement>();
    }
    return acc;
  }, {} as Record<string, React.RefObject<HTMLDivElement>>);

  const handleScrollTo = (id: string) => {
    refs[id]?.current?.scrollIntoView({ behavior: "smooth" });
  };

  const components = {
    img: ({ src, alt }: { src?: string; alt?: string }) => {
      const resolvedSrc = imagesMap[src || ""];
      if (!resolvedSrc) {
        return <div style={{ color: "red" }}>Image not found: {alt}</div>;
      }
      return <img src={resolvedSrc} alt={alt} style={{ maxWidth: "100%" }} />;
    },
  };

  const handleMainSectionClick = (section: (typeof sections)[number]) => {
    if (section.subSections && section.subSections.length > 0) {
      handleScrollTo(section.subSections[0].id);
    } else {
      handleScrollTo(section.id);
    }
  };

  useEffect(() => {
    if (sections) {
      const autoExpandSection: string[] = [];
      sections.forEach((section) => {
        if (section.subSections && section.subSections.length > 0) {
          autoExpandSection.push(section.id);
        }
      });

      if (autoExpandSection.length > 0) setExpandedSections(autoExpandSection);
    }
  }, [sections]);

  const debounceFunction = useCallback(
    debounce((term: string) => {
      if (term === "") {
        setSearchResults([]);
        return;
      }

      const results: {
        element: Element;
        snippet: string;
        sectionTitle: string;
        index: number;
      }[] = [];
      const markdownSections = document.querySelectorAll(".markdown-body");
      markdownSections.forEach((section) => {
        let sectionTitle = "Untitled Section";
        let currentNode: any = section;

        while (currentNode) {
          const header = currentNode.querySelector("h1, h2, h3, h4, h5, h6");
          if (header) {
            sectionTitle = header.textContent ? header.textContent.trim() : "";
            break;
          }
          currentNode = currentNode.parentElement;
        }

        const excludedTags = new Set(["STRONG", "OL", "UL"]);
        const elements = Array.from(section.querySelectorAll("*")).filter(
          (node) => {
            if (excludedTags.has(node.tagName)) return false;

            if (node.tagName === "DIV" && filteredIds.includes(node.id))
              return false;

            return true;
          }
        );

        elements.forEach((node: any) => {
          const textContent = node.innerText || node.textContent;

          if (textContent) {
            const regex = new RegExp(term, "gi");
            let match;

            while ((match = regex.exec(textContent))) {
              const line = textContent
                .trim()
                .replace(
                  new RegExp(term, "gi"),
                  (match: string) => `**${match}**`
                );

              if (
                !results.some(
                  (res) =>
                    (res.snippet.includes(line) ||
                      line.includes(res.snippet)) &&
                    res.sectionTitle === sectionTitle
                )
              ) {
                results.push({
                  element: node,
                  snippet: line,
                  sectionTitle,
                  index: match.index,
                });
              }
            }
          }
        });
      });
      const groupedData = results.reduce((acc: any, obj) => {
        const { sectionTitle } = obj;
        if (!acc[sectionTitle]) {
          acc[sectionTitle] = [];
        }
        acc[sectionTitle].push(obj);
        return acc;
      }, {});

      setSearchResults([groupedData]);
    }, 300),
    []
  );

  const handleSearch = (e: { target: { value: string } }) => {
    const term = e.target.value.trim();
    setSearchTerm(term);
    debounceFunction(term);
  };

  const handleResultClick = (result: {
    sectionTitle?: string;
    snippet?: string;
    element?: Element;
  }) => {
    const { element } = result;

    if (!element) {
      return;
    }

    element.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    setSearchResults([]);
    setSearchTerm("");
  };

  const sidebar = () => (
    <div className="sidebar">
      <div className="logo_container">
        <img src={Images.LOGO} />
      </div>

      <div style={{ listStyle: "none", padding: "0" }}>
        {sections.map((section) => (
          <div key={section.id} style={{ marginBottom: "20px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                cursor: "pointer",
              }}
            >
              <div style={{ width: "20px" }}>
                {section.subSections ? (
                  <span onClick={() => toggleSection(section.id)}>
                    {expandedSections.includes(section.id) ? (
                      <IoIosArrowDown />
                    ) : (
                      <IoIosArrowForward />
                    )}
                  </span>
                ) : (
                  <></>
                )}
              </div>
              <button
                style={{
                  background: "none",
                  border: "none",
                  color: "black",
                  cursor: "pointer",
                  fontWeight: "bold",
                  padding: "0",
                  marginLeft: "5px",
                }}
                onClick={() => handleMainSectionClick(section)}
              >
                {section.title}
              </button>
            </div>
            {section.subSections && expandedSections.includes(section.id) && (
              <div
                style={{
                  listStyle: "none",
                  paddingLeft: "15px",
                  marginTop: "10px",
                }}
              >
                {section.subSections.map((subSection) => (
                  <div key={subSection.id} style={{ marginBottom: "10px" }}>
                    <button
                      style={{
                        background: "none",
                        border: "none",
                        color: "rgb(51, 51, 51)",
                        cursor: "pointer",
                        padding: "0",
                        marginLeft: "20px",
                      }}
                      onClick={() => handleScrollTo(subSection.id)}
                    >
                      {subSection.title}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const toggleSidebar = () => {
    setVisible(!visible);
  };
  return (
    <div style={{ display: "flex" }} className="documentation">
      {/* Sidebar */}
      <Drawer
        title={false}
        placement="left"
        closable={false}
        onClose={() => setVisible(false)}
        visible={visible}
        key={"left"}
        width={280}
      >
        <Sider trigger={null} width={280} style={{ background: "transparent" }}>
          {sidebar()}
        </Sider>
      </Drawer>
      <Sider
        width={260}
        className="responsiveSider"
        style={{ background: "transparent" }}
      >
        {sidebar()}
      </Sider>

      {/* Documentation Content */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          maxHeight: "100vh",
        }}
      >
        <div className="search">
          <div className="sideBarMenuTab">
            <IoMenu onClick={toggleSidebar} fontSize={25} />
          </div>
          <div
            style={{
              width: "100%",
              maxWidth: "500px",
              position: "relative",
              marginLeft: "auto",
            }}
          >
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={handleSearch}
              style={{
                padding: "8px",
                borderRadius: "4px",
                border: "1px solid #ccc",
                flex: "1",
                width: "100%",
              }}
            />

            {searchResults.length > 0 && (
              <div className="search-content">
                <Collapse
                  accordion
                  style={{
                    borderRadius: "10px",
                    overflow: "hidden",
                    backgroundColor: "#f5f5f5",
                  }}
                >
                  {Object.keys(searchResults[0]).map((section: string) => (
                    <Panel
                      header={
                        <div style={{ fontWeight: "bold" }}>{section}</div>
                      }
                      key={section}
                      style={{
                        fontSize: "16px",
                        backgroundColor: "#fafafa",
                      }}
                    >
                      {searchResults[0][section].map(
                        (result: {
                          sectionTitle?: string;
                          snippet?: string;
                          element?: Element;
                        }) => (
                          <div
                            style={{
                              fontSize: "14px",
                              color: "gray",
                              padding: "5px 0px",
                              cursor: "pointer",
                            }}
                            onClick={() => handleResultClick(result)}
                          >
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm]}
                              components={components}
                            >
                              {result.snippet}
                            </ReactMarkdown>

                            <Divider
                              style={{
                                margin: "10px 0px",
                              }}
                            />
                          </div>
                        )
                      )}
                    </Panel>
                  ))}
                </Collapse>
              </div>
            )}
          </div>
        </div>

        <div style={{ padding: "0px 20px" }}>
          {sections.map((section) => (
            <div
              className="markdown-body"
              style={{
                backgroundColor: "white",
                color: "black",
              }}
            >
              {section.subSections ? (
                section.subSections.map((subSection) => (
                  <div
                    key={subSection.id}
                    id={subSection.id}
                    ref={refs[subSection.id]}
                    style={{ marginBottom: "20px", scrollMarginTop: "70px" }}
                  >
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={components}
                    >
                      {subSection.content}
                    </ReactMarkdown>
                  </div>
                ))
              ) : (
                <div
                  key={section.id}
                  id={section.id}
                  ref={refs[section.id]}
                  style={{ marginBottom: "20px", scrollMarginTop: "70px" }}
                >
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={components}
                  >
                    {section.content}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MarkdownPage;
