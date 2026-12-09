export const publicReport = {
  "title": "西双版纳热带植物园2021年植物图片数据集",
  "identifier": "https://doi.org/10.12282/plantdata.0368",
  "repo": "中国科学院植物科学数据中心",
  "api_version": "v2",
  "total_score": [
    {
      "category": "F",
      "score": 12,
      "norm_score": 0.8571,
      "max_score": 14
    },
    {
      "category": "A",
      "score": 6,
      "norm_score": 0.8571,
      "max_score": 7
    },
    {
      "category": "I",
      "score": 2,
      "norm_score": 1.0,
      "max_score": 2
    },
    {
      "category": "R",
      "score": 7,
      "norm_score": 0.7,
      "max_score": 10
    },
    {
      "category": "G",
      "score": 5.75,
      "norm_score": 0.8214,
      "max_score": 7
    }
  ],
  "url": "https://datatrusted.cn/service/dataFair/results/6d769c495df443c3867b13ea10538773",
  "groups": [
    {
      "code": "F",
      "name": "可发现",
      "items": [
        {
          "code": "F1",
          "title": "使用了通用的数据标识体系",
          "score": 6,
          "max": 6,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "F1.1",
              "title": "数据具有全球唯一标识符",
              "score": 3,
              "max": 3,
              "comment": "",
              "requirement": "数据具有全球唯一标识符",
              "recommendation": "建议为数据注册全球唯一标识符（例如，CSTR，详情访问https://www.cstr.cn/）"
            },
            {
              "code": "F1.2",
              "title": "标识可以解析，通过解析唯一标识符定位到所标识的数据资源。",
              "score": 3,
              "max": 3,
              "comment": "",
              "requirement": "标识可以解析，通过解析唯一标识符定位到所标识的数据资源。",
              "recommendation": "建议为数据注册全球唯一标识符（例如，CSTR，详情访问https://www.cstr.cn/）"
            }
          ]
        },
        {
          "code": "F2",
          "title": "采用了丰富的元数据描述数据",
          "score": 3,
          "max": 3,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "F2",
              "title": "元数据包括描述性核心元素（创建者、标题、数据标识符、发布机构、发布日期、摘要和关键字），以支持数据可发现",
              "score": 3,
              "max": 3,
              "comment": "",
              "requirement": "元数据包括描述性核心元素（创建者、标题、数据标识符、发布机构、发布日期、摘要和关键字），以支持数据可发现",
              "recommendation": "建议使用丰富元数据元素，包括但不限于数据创建者、标题、数据标识符、发布机构、发布日期、摘要和关键字等"
            }
          ]
        },
        {
          "code": "F3",
          "title": "元数据准确描述了实体数据",
          "score": 0,
          "max": 2,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "F3",
              "title": "元数据准确描述了实体数据访问地址、实体数据文件名称、数据量、数据格式等信息",
              "score": 0,
              "max": 2,
              "comment": "1. 实体数据缺少数据量\n2. 实体数据缺乏访问地址\n3. 实体数据缺乏数据格式字段",
              "requirement": "元数据准确描述了实体数据访问地址、实体数据文件名称、数据量、数据格式等信息",
              "recommendation": "建议在元数据中准确描述实体数据访问地址、实体数据文件名称、数据量、数据格式字段。此项未通过，可能由于工具未访问到实体数据所致，可上传实体数据后，重新验证"
            }
          ]
        },
        {
          "code": "F4",
          "title": "元数据提供机器可读格式并可被机器检索",
          "score": 3,
          "max": 3,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "F4",
              "title": "元数据提供机器可读格式并可被机器检索",
              "score": 3,
              "max": 3,
              "comment": "",
              "requirement": "元数据提供机器可读格式并可被机器检索",
              "recommendation": "建议提供JSON-LD, Dublin Core, RDFa等机器可读元数据格式"
            }
          ]
        }
      ]
    },
    {
      "code": "A",
      "name": "可访问",
      "items": [
        {
          "code": "A1.1",
          "title": "元数据支持用户在线访问",
          "score": 3,
          "max": 3,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "A1",
              "title": "元数据支持用户在线访问",
              "score": 3,
              "max": 3,
              "comment": "",
              "requirement": "元数据可被持续访问",
              "recommendation": "建议检查元数据访问连通性"
            }
          ]
        },
        {
          "code": "A2",
          "title": "明确的数据开放共享方式",
          "score": 3,
          "max": 3,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "A2",
              "title": "明确的数据开放共享方式",
              "score": 3,
              "max": 3,
              "comment": "",
              "requirement": "元数据中描述了数据的访问级别和访问条件",
              "recommendation": "建议依据数据的共享权限描述数据实体文件的访问权限；若数据设置了保护期，请规范描述数据的可用日期；若数据访问权限是有条件公开，请规范描述数据文件的访问条件"
            }
          ]
        },
        {
          "code": "A3",
          "title": "实体数据支持用户访问",
          "score": 0,
          "max": 1,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "A3",
              "title": "实体数据支持用户访问",
              "score": 0,
              "max": 1,
              "comment": "实体数据未使用标准化通信协议",
              "requirement": "实体数据可被持续访问",
              "recommendation": "建议检查实体数据访问连通性"
            }
          ]
        }
      ]
    },
    {
      "code": "I",
      "name": "可互操作",
      "items": [
        {
          "code": "I1",
          "title": "采用通用的互操作协议提供数据服务",
          "score": 2,
          "max": 2,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "I1",
              "title": "采用通用的互操作协议提供数据服务",
              "score": 2,
              "max": 2,
              "comment": "",
              "requirement": "支持 OAI-PMH等通用互操作协议等进行元数据收集",
              "recommendation": "建议使用通用的互操作协议提供数据服务"
            }
          ]
        }
      ]
    },
    {
      "code": "R",
      "name": "可重用",
      "items": [
        {
          "code": "R1",
          "title": "使用数据许可",
          "score": 2,
          "max": 2,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "R1",
              "title": "使用数据许可",
              "score": 2,
              "max": 2,
              "comment": "",
              "requirement": "元数据中描述了数据使用的许可声明",
              "recommendation": "建议在元数据中描述数据使用的许可声明（符合SPDX规范: https://spdx.org/licenses/） "
            }
          ]
        },
        {
          "code": "R2",
          "title": "明确的数据权属信息，支持数据引用",
          "score": 3,
          "max": 3,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "R2",
              "title": "明确的数据权属信息，支持数据引用",
              "score": 3,
              "max": 3,
              "comment": "",
              "requirement": "元数据描述了数据创建或生成的出处信息",
              "recommendation": "建议元数据包含数据创建或生成的出处信息，支持生成数据引用，包括作者、名称（版本）、创建机构、创建时间、发布机构、发布时间、唯一标识符、解析地址"
            }
          ]
        },
        {
          "code": "R3",
          "title": "（元）数据符合相关科研领域的标准",
          "score": 2,
          "max": 5,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "R3.1",
              "title": "使用了通用的元数据标准",
              "score": 2,
              "max": 2,
              "comment": "",
              "requirement": "使用了领域通用元数据标准",
              "recommendation": "建议使用领域通用元数据标准"
            },
            {
              "code": "R3.2",
              "title": "使用了通用的数据格式",
              "score": 0,
              "max": 3,
              "comment": "1. 无法访问实体数据",
              "requirement": "使用了领域通用的数据格式",
              "recommendation": "建议使用领域通用的数据格式"
            }
          ]
        }
      ]
    },
    {
      "code": "G",
      "name": "可管理",
      "items": [
        {
          "code": "G1",
          "title": "数据符合安全与伦理审查要求",
          "score": 3,
          "max": 3,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "G1",
              "title": "数据符合安全与伦理审查要求",
              "score": 3,
              "max": 3,
              "comment": "",
              "requirement": "数据内容符合相关法律规定，且无政治错误、无军事和科学技术泄密等情况，不涉及侵犯隐私、危害公共安全等的不当信息",
              "recommendation": "建议检查数据内容，确保符合相关法律规定，且无政治错误、无军事和科学技术泄密等情况，不涉及侵犯隐私、危害公共安全等的不当信息"
            }
          ]
        },
        {
          "code": "G2",
          "title": "元数据符合合规性要求",
          "score": 0.75,
          "max": 1,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "G2",
              "title": "元数据符合合规性要求",
              "score": 0.75,
              "max": 1,
              "comment": "1. ''关键词: ['植物图片', '西双版纳热带植物园', '植物图片', '西双版纳热带植物园'] 应满足3个及以上且不重复''",
              "requirement": "核心元数据元素规范描述（创建者、标题、数据标识符、提交机构、发布机构、发布日期、摘要和关键字），以支持数据可发现",
              "recommendation": "建议使用丰富元数据元素规范描述数据： ①摘要100字以上 ②发布日期规范格式 ③关键字3个以上，不重复 ④具有学科分类，并按照国标填写 ⑤具有提交机构标识符 ⑥具有发布机构标识符 ⑦具有作者标识符 ⑧具有作者邮箱"
            }
          ]
        },
        {
          "code": "G3",
          "title": "使用自主的标识体系",
          "score": 1,
          "max": 1,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "G3",
              "title": "使用自主的标识体系",
              "score": 1,
              "max": 1,
              "comment": "",
              "requirement": "数据使用我国自主的标识体系",
              "recommendation": "建议为数据注册我国自主科技资源标识体系CSTR（详情访问https://www.cstr.cn/）"
            }
          ]
        },
        {
          "code": "G4",
          "title": "依托的科学数据服务平台符合服务认证要求",
          "score": 1,
          "max": 1,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "G4",
              "title": "依托的科学数据服务平台符合服务认证要求",
              "score": 1,
              "max": 1,
              "comment": "",
              "requirement": "数据服务平台被收录",
              "recommendation": "建议使用在科学数据可信认证系统中注册的科学数据服务平台"
            }
          ]
        },
        {
          "code": "G5",
          "title": "数据可溯源",
          "score": 0,
          "max": 1,
          "comment": "",
          "requirement": "",
          "recommendation": "",
          "children": [
            {
              "code": "G5",
              "title": "数据可溯源",
              "score": 0,
              "max": 1,
              "comment": "1. 若有关联论文信息，可按照建议添加相应字段\n2. 若有资助项目信息, 可按照建议添加相应字段",
              "requirement": "元数据中描述了数据关联实体信息",
              "recommendation": "建议对其他高质量的（元）数据进行规范的引用。包括但不限于 ①资助项目信息，包括资助项目类型；项目编号；项目/课题名称； ②科学装置信息，包括科学装置类型；科学装置唯一标识符； ③数据关联论文信息，包括论文名称；论文引用信息；论文唯一标识符"
            }
          ]
        }
      ]
    }
  ]
};
